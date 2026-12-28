import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import db from './db.js';
import {
  BCRYPT_ROUNDS,
  corsOptions,
  securityHeaders,
  createRateLimiter,
  asTrimmedString,
  validatePasswordPolicy,
  EMAIL_REGEX,
  NUIT_REGEX,
  BI_REGEX,
  HEX_COLOR_REGEX
} from './security.js';
import {
  createSession,
  destroySession,
  destroyUserSessions,
  requireAuth,
  requireGestor,
  requireRoles,
  isGestorRole,
  resolveSession,
  purgeExpiredSessions,
  hmacDigest,
  safeEqualHex,
  signChallengeToken,
  verifyChallengeToken,
  checkLoginLockout,
  recordLoginFailure,
  clearLoginFailures
} from './sessions.js';
import {
  validarProcesso,
  limparProcessoDoCandidato,
  aplicarRegrasDeNegocio,
  limparParaConsultaPublica,
  listarProcessos,
  obterProcesso,
  gravarProcesso,
  eliminarProcesso,
  sincronizarEstadoNoJson
} from './processos.js';

const app = express();
const PORT = process.env.PORT || 3001;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const GOOGLE_CLIENT_ID = process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '';

// Hash fictício para igualar o tempo de resposta quando o utilizador não existe
const DUMMY_HASH = bcrypt.hashSync('sernic-timing-equaliser-2026', 12);

app.disable('x-powered-by');
app.set('trust proxy', 'loopback');
app.use(securityHeaders);
app.use(cors(corsOptions()));
app.use('/api/gestor/processos/importar', express.json({ limit: '10mb' }));
app.use(express.json({ limit: '300kb' }));

app.use('/api', createRateLimiter({
  windowMs: 60 * 1000,
  max: 300,
  message: 'Demasiados pedidos. Aguarde um momento e tente novamente.'
}));

// Protecção estrita contra força bruta em autenticação (activa em todos os ambientes)
const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  keyFn: req => `${req.ip}|${asTrimmedString(req.body?.identifier, 120).toLowerCase()}`,
  message: 'Demasiadas tentativas de autenticação. Aguarde 15 minutos antes de tentar novamente.'
});

const sensitiveLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Demasiados pedidos para esta operação. Aguarde alguns minutos.'
});

// Log access helper
function logAudit(nuit, acao, detalhes) {
  try {
    const stmt = db.prepare('INSERT INTO logs_acesso (nuit, acao, detalhes) VALUES (?, ?, ?)');
    stmt.run(nuit || 'ANONIMO', acao, detalhes || '');
  } catch (err) {
    console.error('Erro ao registar log de auditoria:', err);
  }
}

// Registo imutável com encadeamento HMAC-SHA256 no Livro de Auditoria do servidor
function appendAuditoriaEvento({ operador, perfil = '', acao, candidato = '', estadoAnterior = '', novoEstado = '', motivo = '' }) {
  try {
    const now = new Date();
    const dataHora = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const totalRow = db.prepare('SELECT COUNT(*) as n FROM auditoria').get();
    const seq = (totalRow?.n || 0) + 1;
    const id = `AUD-SRV-${String(seq).padStart(4, '0')}`;
    const ultimo = db.prepare('SELECT hash_integridade FROM auditoria ORDER BY criado_em DESC, rowid DESC LIMIT 1').get();
    const prevHash = ultimo?.hash_integridade || 'GENESIS';
    const payloadStr = `${prevHash}|${id}|${dataHora}|${operador}|${acao}|${candidato}|${estadoAnterior}|${novoEstado}|${motivo}`;
    const hashIntegridade = hmacDigest(payloadStr);

    db.prepare(`
      INSERT INTO auditoria (id, data_hora, operador, perfil, acao, candidato, estado_anterior, novo_estado, motivo, hash_integridade)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, dataHora, operador, perfil, acao, candidato, estadoAnterior, novoEstado, motivo, hashIntegridade);
    return id;
  } catch (err) {
    console.error('Erro ao gravar evento de auditoria:', err);
    return null;
  }
}

// Verificação criptográfica do access_token da Google junto dos servidores oficiais da Google
async function verifyGoogleAccessToken(accessToken) {
  if (typeof accessToken !== 'string' || accessToken.trim().length < 20) {
    return null;
  }
  const cleanToken = accessToken.trim();
  try {
    const [tokenInfoRes, userInfoRes] = await Promise.all([
      fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(cleanToken)}`),
      fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${cleanToken}` }
      })
    ]);

    if (!tokenInfoRes.ok || !userInfoRes.ok) {
      return null;
    }

    const tokenInfo = await tokenInfoRes.json();
    const userInfo = await userInfoRes.json();

    const audience = tokenInfo.aud || tokenInfo.azp || '';
    if (GOOGLE_CLIENT_ID && audience !== GOOGLE_CLIENT_ID) {
      return null;
    }
    if (Number(tokenInfo.expires_in) <= 0) {
      return null;
    }

    const emailVerified = userInfo.email_verified === true || userInfo.email_verified === 'true';
    const email = asTrimmedString(userInfo.email, 120).toLowerCase();
    if (!emailVerified || !EMAIL_REGEX.test(email)) {
      return null;
    }
    if (tokenInfo.sub && userInfo.sub && tokenInfo.sub !== userInfo.sub) {
      return null;
    }

    return {
      email,
      sub: asTrimmedString(userInfo.sub || tokenInfo.sub, 120),
      name: asTrimmedString(userInfo.name || email.split('@')[0], 120),
      picture: typeof userInfo.picture === 'string' && userInfo.picture.startsWith('https://')
        ? userInfo.picture.slice(0, 300)
        : null
    };
  } catch {
    return null;
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'SERNIC - Plataforma de Candidaturas',
    timestamp: new Date().toISOString()
  });
});

// ==================== AUTENTICAÇÃO TRADICIONAL ====================
app.post('/api/auth/login', loginLimiter, (req, res) => {
  const identifier = asTrimmedString(req.body?.identifier, 120);
  const rawPassword = typeof req.body?.password === 'string' ? req.body.password.slice(0, 128) : '';

  if (!identifier || !rawPassword) {
    return res.status(400).json({
      success: false,
      message: 'Por favor, informe o NUIT / E-mail e a Senha.'
    });
  }

  const lockKey = `${req.ip}|${identifier.toLowerCase()}`;
  const lockStatus = checkLoginLockout(lockKey);
  if (lockStatus.blocked) {
    res.setHeader('Retry-After', String(lockStatus.retryAfterSec));
    return res.status(429).json({
      success: false,
      message: `Conta temporariamente bloqueada por excesso de tentativas falhadas. Aguarde ${Math.ceil(lockStatus.retryAfterSec / 60)} minuto(s).`
    });
  }

  try {
    const lowerId = identifier.toLowerCase();
    const user = db.prepare(`
      SELECT id, nuit, name, email, role, bi, telefone, provincia, google_verified, password, created_at
      FROM users
      WHERE nuit = ? OR lower(email) = ?
      LIMIT 1
    `).get(identifier, lowerId);

    const hasBcryptHash = Boolean(user?.password && user.password.startsWith('$2'));
    const passwordOk = hasBcryptHash
      ? bcrypt.compareSync(rawPassword, user.password)
      : (bcrypt.compareSync(rawPassword, DUMMY_HASH) && false);

    if (!user || !passwordOk) {
      const failResult = recordLoginFailure(lockKey);
      logAudit(identifier, 'LOGIN_FALHOU', user ? 'Senha incorrecta' : 'Utilizador não encontrado');
      return res.status(failResult.blocked ? 429 : 401).json({
        success: false,
        message: failResult.blocked
          ? 'Demasiadas tentativas inválidas. Acesso bloqueado temporariamente por 15 minutos.'
          : 'Credenciais inválidas. Verifique o NUIT / E-mail e a senha.'
      });
    }

    // Modos separados: gestores só entram pela Área de Gestão e candidatos pelo Portal
    const modo = req.body?.expectedRole === 'gestor' ? 'gestor' : 'candidate';
    const eGestor = isGestorRole(user.role);
    if (modo === 'gestor' && !eGestor) {
      recordLoginFailure(lockKey);
      logAudit(user.nuit, 'LOGIN_FALHOU', 'Candidato tentou entrar na Área de Gestão');
      return res.status(403).json({
        success: false,
        message: 'Estas credenciais pertencem a um candidato. Utilize o Portal de Recrutamento.'
      });
    }
    if (modo === 'candidate' && eGestor) {
      recordLoginFailure(lockKey);
      logAudit(user.nuit, 'LOGIN_FALHOU', 'Gestor tentou entrar pelo Portal do Candidato');
      return res.status(403).json({
        success: false,
        message: 'Contas de gestão devem entrar pela Área de Gestão e Júri.'
      });
    }

    clearLoginFailures(lockKey);

    const candidaturas = eGestor ? [] : db.prepare(`
      SELECT * FROM candidaturas WHERE nuit = ? ORDER BY data_submissao DESC
    `).all(user.nuit);

    const token = createSession(user.id, req);
    logAudit(user.nuit, eGestor ? 'LOGIN_GESTOR' : 'LOGIN_SUCESSO', `Acesso efectuado com perfil ${user.role}`);

    const { password: _, ...userSafe } = user;
    return res.json({
      success: true,
      message: eGestor ? `Painel de Gestão activo: Bem-vindo(a), ${user.name}!` : `Bem-vindo(a), ${user.name}!`,
      user: userSafe,
      token,
      candidaturas
    });
  } catch (err) {
    console.error('Erro no login:', err);
    return res.status(500).json({
      success: false,
      message: 'Erro interno ao processar autenticação.'
    });
  }
});

// Registo oficial de novo candidato com palavra-passe forte e bcrypt custo 12
app.post('/api/auth/register', sensitiveLimiter, (req, res) => {
  const nome = asTrimmedString(req.body?.nome, 150);
  const bi = asTrimmedString(req.body?.bi, 20).toUpperCase();
  const nuit = asTrimmedString(req.body?.nuit, 15);
  const email = asTrimmedString(req.body?.email, 120).toLowerCase();
  const telefone = asTrimmedString(req.body?.telefone, 25);
  const provincia = asTrimmedString(req.body?.provincia, 60) || 'Maputo Cidade';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!nome || nome.length < 3) {
    return res.status(400).json({ success: false, message: 'O Nome Completo é obrigatório.' });
  }
  if (!BI_REGEX.test(bi)) {
    return res.status(400).json({ success: false, message: 'BI inválido: deve conter 12 números seguidos de 1 letra.' });
  }
  if (!NUIT_REGEX.test(nuit)) {
    return res.status(400).json({ success: false, message: 'NUIT inválido: deve conter exactamente 9 dígitos.' });
  }
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ success: false, message: 'Endereço de correio eletrónico inválido.' });
  }
  if (!telefone || telefone.length < 9) {
    return res.status(400).json({ success: false, message: 'Contacto telefónico obrigatório.' });
  }
  const pwdError = validatePasswordPolicy(password);
  if (pwdError) {
    return res.status(400).json({ success: false, message: pwdError });
  }

  try {
    const conflict = db.prepare(`
      SELECT id, nuit, bi, email FROM users
      WHERE nuit = ? OR (bi IS NOT NULL AND upper(bi) = ?) OR lower(email) = ?
      LIMIT 1
    `).get(nuit, bi, email);

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: 'Já existe uma conta registada com este NUIT, BI ou endereço de e-mail.'
      });
    }

    const hash = bcrypt.hashSync(password, BCRYPT_ROUNDS);
    const insert = db.prepare(`
      INSERT INTO users (nuit, name, password, email, role, bi, telefone, provincia, google_verified)
      VALUES (?, ?, ?, ?, 'candidate', ?, ?, ?, 0)
    `).run(nuit, nome, hash, email, bi, telefone, provincia);

    const createdUser = db.prepare(`
      SELECT id, nuit, name, email, role, bi, telefone, provincia, google_verified, created_at
      FROM users WHERE id = ?
    `).get(insert.lastInsertRowid);

    const token = createSession(createdUser.id, req);
    logAudit(nuit, 'REGISTO_CANDIDATO', `Nova conta de candidato criada (${email})`);

    return res.status(201).json({
      success: true,
      message: 'Conta de candidato criada e autenticada com sucesso!',
      user: createdUser,
      token,
      candidaturas: []
    });
  } catch (err) {
    console.error('Erro ao registar candidato:', err);
    return res.status(500).json({ success: false, message: 'Erro interno ao criar a conta.' });
  }
});

// Actualização segura de contactos do próprio utilizador autenticado
app.put('/api/auth/perfil', requireAuth, sensitiveLimiter, (req, res) => {
  const { user } = req.session;
  const telefone = asTrimmedString(req.body?.telefone, 25);
  const email = asTrimmedString(req.body?.email, 120).toLowerCase();
  const provincia = asTrimmedString(req.body?.provincia, 60);

  if (email && !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ success: false, message: 'Endereço de e-mail inválido.' });
  }
  if (telefone && telefone.length < 9) {
    return res.status(400).json({ success: false, message: 'Contacto telefónico inválido.' });
  }

  try {
    if (email && email !== (user.email || '').toLowerCase()) {
      const existingEmail = db.prepare('SELECT id FROM users WHERE lower(email) = ? AND id != ?').get(email, user.id);
      if (existingEmail) {
        return res.status(409).json({ success: false, message: 'Este e-mail já está associado a outra conta.' });
      }
    }

    db.prepare(`
      UPDATE users
      SET telefone = COALESCE(NULLIF(?, ''), telefone),
          email = COALESCE(NULLIF(?, ''), email),
          provincia = COALESCE(NULLIF(?, ''), provincia)
      WHERE id = ?
    `).run(telefone, email, provincia, user.id);

    const updated = db.prepare(`
      SELECT id, nuit, name, email, role, bi, telefone, provincia, google_verified, created_at
      FROM users WHERE id = ?
    `).get(user.id);

    logAudit(user.nuit, 'PERFIL_ACTUALIZADO', 'Contactos de conta actualizados pelo próprio utilizador');
    return res.json({ success: true, message: 'Dados de contacto actualizados com sucesso!', user: updated });
  } catch (err) {
    console.error('Erro ao actualizar perfil:', err);
    return res.status(500).json({ success: false, message: 'Erro ao actualizar contactos.' });
  }
});

// ==================== AUTENTICAÇÃO GOOGLE OAUTH 2.0 VERIFICADA NO SERVIDOR ====================
app.post('/api/auth/google/verify', loginLimiter, async (req, res) => {
  const accessToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken : '';
  const mode = req.body?.mode === 'recover' ? 'recover' : 'auth';

  const googleUser = await verifyGoogleAccessToken(accessToken);
  if (!googleUser) {
    logAudit('ANONIMO', 'LOGIN_GOOGLE_FALHOU', 'Token OAuth Google inválido, expirado ou não corresponde à aplicação');
    return res.status(401).json({
      success: false,
      message: 'Não foi possível validar criptograficamente a sessão com os servidores da Google.'
    });
  }

  try {
    const user = db.prepare(`
      SELECT id, nuit, name, email, role, bi, telefone, provincia, google_verified
      FROM users WHERE lower(email) = ?
    `).get(googleUser.email);

    if (user && isGestorRole(user.role)) {
      logAudit(user.nuit, 'LOGIN_GOOGLE_BLOQUEADO', 'Tentativa de acesso a conta de gestão via Google');
      return res.status(403).json({
        success: false,
        message: 'Contas de gestão institucional não podem autenticar via Google. Utilize o acesso com senha.'
      });
    }

    if (mode === 'recover') {
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Nenhuma conta de candidato encontrada com este e-mail Google.'
        });
      }
      const candidaturas = db.prepare('SELECT * FROM candidaturas WHERE nuit = ? OR lower(email) = ? ORDER BY data_submissao DESC').all(user.nuit, googleUser.email);
      const token = createSession(user.id, req);
      logAudit(user.nuit, 'RECUPERACAO_GOOGLE', `Acesso recuperado com confirmação criptográfica Google (${googleUser.email})`);
      return res.json({
        success: true,
        isComplete: true,
        message: `Identidade confirmada pela Google! Acesso recuperado para ${user.name}.`,
        user: { ...user, picture: googleUser.picture, authProvider: 'google', googleVerified: true },
        token,
        candidaturas
      });
    }

    if (user && user.role === 'candidate' && user.bi && user.nuit && user.telefone) {
      const candidaturas = db.prepare('SELECT * FROM candidaturas WHERE nuit = ? OR lower(email) = ? ORDER BY data_submissao DESC').all(user.nuit, googleUser.email);
      const token = createSession(user.id, req);
      logAudit(user.nuit, 'LOGIN_GOOGLE', `Sessão iniciada com verificação Google (${googleUser.email})`);
      return res.json({
        success: true,
        isComplete: true,
        user: { ...user, picture: googleUser.picture, authProvider: 'google', googleVerified: true },
        token,
        candidaturas
      });
    }

    // Emite token HMAC-SHA256 de curta duração comprovando que a Google autenticou este e-mail
    const googleAssertionToken = signChallengeToken({
      purpose: 'google_complete',
      email: googleUser.email,
      sub: googleUser.sub,
      name: googleUser.name
    }, 20 * 60 * 1000);

    return res.json({
      success: true,
      isComplete: false,
      googleProfile: {
        email: googleUser.email,
        name: googleUser.name,
        picture: googleUser.picture
      },
      googleAssertionToken,
      partialUser: user ? { name: user.name, email: user.email, nuit: user.nuit, bi: user.bi, telefone: user.telefone } : null
    });
  } catch (err) {
    console.error('Erro na verificação Google:', err);
    return res.status(500).json({ success: false, message: 'Erro interno ao validar conta Google.' });
  }
});

// Concluir registo institucional de conta já autenticada criptograficamente pela Google
app.post('/api/auth/google/complete-profile', sensitiveLimiter, (req, res) => {
  const assertionToken = typeof req.body?.googleAssertionToken === 'string' ? req.body.googleAssertionToken : '';
  const assertion = verifyChallengeToken(assertionToken, 'google_complete');
  if (!assertion || !EMAIL_REGEX.test(assertion.email)) {
    return res.status(401).json({
      success: false,
      message: 'A verificação Google expirou ou é inválida. Autentique novamente com a sua conta Google.'
    });
  }

  const cleanEmail = assertion.email.toLowerCase();
  const name = asTrimmedString(req.body?.nome || assertion.name, 120);
  const bi = asTrimmedString(req.body?.bi, 20).toUpperCase();
  const nuit = asTrimmedString(req.body?.nuit, 15);
  const telefone = asTrimmedString(req.body?.telefone, 25);
  const provincia = asTrimmedString(req.body?.provincia, 60) || 'Maputo Cidade';

  if (!name || name.length < 3) {
    return res.status(400).json({ success: false, message: 'O Nome Completo é obrigatório.' });
  }
  if (!BI_REGEX.test(bi)) {
    return res.status(400).json({ success: false, message: 'Bilhete de Identidade (BI) inválido. Deve conter 12 números seguidos de 1 letra.' });
  }
  if (!NUIT_REGEX.test(nuit)) {
    return res.status(400).json({ success: false, message: 'NUIT inválido. Deve conter exactamente 9 dígitos.' });
  }
  if (!telefone || telefone.length < 9) {
    return res.status(400).json({ success: false, message: 'Contacto telefónico obrigatório.' });
  }

  try {
    const existingNuit = db.prepare('SELECT id, email, role FROM users WHERE nuit = ?').get(nuit);
    if (existingNuit && (existingNuit.email?.toLowerCase() !== cleanEmail || isGestorRole(existingNuit.role))) {
      return res.status(409).json({ success: false, message: 'Este NUIT já se encontra registado num outro utilizador.' });
    }

    const existingBi = db.prepare('SELECT id, email FROM users WHERE upper(bi) = ?').get(bi);
    if (existingBi && existingBi.email?.toLowerCase() !== cleanEmail) {
      return res.status(409).json({ success: false, message: 'Este Bilhete de Identidade já se encontra registado noutra conta.' });
    }

    let user = db.prepare('SELECT id, role FROM users WHERE lower(email) = ? OR nuit = ?').get(cleanEmail, nuit);
    if (user && isGestorRole(user.role)) {
      return res.status(403).json({ success: false, message: 'Contas de gestão não podem ser vinculadas via Google.' });
    }

    if (user) {
      db.prepare(`
        UPDATE users
        SET name = ?, nuit = ?, bi = ?, telefone = ?, provincia = ?, google_verified = 1, role = 'candidate'
        WHERE id = ?
      `).run(name, nuit, bi, telefone, provincia, user.id);
    } else {
      const insert = db.prepare(`
        INSERT INTO users (nuit, name, password, email, role, bi, telefone, provincia, google_verified)
        VALUES (?, ?, 'google_oauth_verified', ?, 'candidate', ?, ?, ?, 1)
      `).run(nuit, name, cleanEmail, bi, telefone, provincia);
      user = { id: insert.lastInsertRowid };
    }

    const fullUser = db.prepare('SELECT id, nuit, name, email, role, bi, telefone, provincia, google_verified FROM users WHERE id = ?').get(user.id);
    const candidaturas = db.prepare('SELECT * FROM candidaturas WHERE nuit = ? OR lower(email) = ? ORDER BY data_submissao DESC').all(fullUser.nuit, fullUser.email);
    const token = createSession(fullUser.id, req);

    logAudit(fullUser.nuit, 'REGISTO_GOOGLE_CONFIRMADO', `Conta de candidato homologada via OAuth Google (${cleanEmail})`);

    return res.json({
      success: true,
      message: 'Registo e conta Google confirmados com sucesso! Bem-vindo(a) ao SERNIC.',
      user: { ...fullUser, authProvider: 'google', googleVerified: true },
      token,
      candidaturas
    });
  } catch (err) {
    console.error('Erro ao homologar registo Google:', err);
    return res.status(500).json({ success: false, message: 'Erro ao registar utilizador.' });
  }
});

// Bloqueia endpoints legados sem token Google criptográfico
app.post('/api/auth/google', loginLimiter, (req, res) => {
  return res.status(401).json({
    success: false,
    message: 'Autenticação Google exige validação OAuth 2.0 oficial através de /api/auth/google/verify.'
  });
});

app.post('/api/auth/google/check', loginLimiter, (req, res) => {
  return res.status(401).json({
    success: false,
    message: 'Autenticação Google exige validação OAuth 2.0 oficial através de /api/auth/google/verify.'
  });
});

app.post('/api/auth/google/recover', sensitiveLimiter, (req, res) => {
  return res.status(401).json({
    success: false,
    message: 'A recuperação via Google exige confirmação OAuth 2.0 oficial através de /api/auth/google/verify.'
  });
});

// Sessão actual (restaurar após recarregar a página)
app.get('/api/auth/sessao', requireAuth, (req, res) => {
  res.json({ success: true, user: req.session.user });
});

app.post('/api/auth/logout', (req, res) => {
  const session = resolveSession(req);
  if (session) {
    destroySession(session.token);
    logAudit(session.user.nuit, 'LOGOUT', 'Sessão terminada pelo utilizador');
  }
  res.json({ success: true });
});

app.post('/api/auth/alterar-senha', requireAuth, loginLimiter, (req, res) => {
  const senhaActual = typeof req.body?.senhaActual === 'string' ? req.body.senhaActual : '';
  const novaSenha = typeof req.body?.novaSenha === 'string' ? req.body.novaSenha : '';
  const { user, token } = req.session;

  const row = db.prepare('SELECT password FROM users WHERE id = ?').get(user.id);
  if (!row || !row.password?.startsWith('$2') || !bcrypt.compareSync(senhaActual, row.password)) {
    logAudit(user.nuit, 'ALTERAR_SENHA_FALHOU', 'Senha actual incorrecta');
    return res.status(400).json({ success: false, message: 'A senha actual está incorrecta.' });
  }
  const erro = validatePasswordPolicy(novaSenha);
  if (erro) return res.status(400).json({ success: false, message: erro });
  if (bcrypt.compareSync(novaSenha, row.password)) {
    return res.status(400).json({ success: false, message: 'A nova senha deve ser diferente da actual.' });
  }

  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(bcrypt.hashSync(novaSenha, BCRYPT_ROUNDS), user.id);
  destroyUserSessions(user.id, token);
  logAudit(user.nuit, 'ALTERAR_SENHA', 'Senha alterada; outras sessões terminadas');
  res.json({ success: true, message: 'Senha alterada com sucesso. As outras sessões abertas foram terminadas.' });
});

// ==================== ÁREA DE GESTÃO (COM RBAC ESTRITO NO SERVIDOR) ====================
app.get('/api/gestor/resumo', requireGestor, (req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS n FROM candidaturas').get().n;
  const porEstado = db.prepare('SELECT status, COUNT(*) AS n FROM candidaturas GROUP BY status ORDER BY n DESC').all();
  const porCarreira = db.prepare('SELECT carreira, COUNT(*) AS n FROM candidaturas GROUP BY carreira ORDER BY n DESC').all();
  const falhasLogin24h = db.prepare(`
    SELECT COUNT(*) AS n FROM logs_acesso
    WHERE acao LIKE '%FALHOU%' AND data_hora >= datetime('now', '-1 day')
  `).get().n;
  res.json({ success: true, resumo: { total, porEstado, porCarreira, falhasLogin24h } });
});

app.get('/api/gestor/candidaturas', requireGestor, (req, res) => {
  const busca = asTrimmedString(req.query.busca, 80);
  const estado = asTrimmedString(req.query.estado, 80);
  const where = [];
  const params = [];
  if (busca) {
    where.push('(nome_completo LIKE ? OR nuit LIKE ? OR codigo_candidatura LIKE ? OR bi_numero LIKE ? OR email LIKE ?)');
    const like = `%${busca}%`;
    params.push(like, like, like, like, like);
  }
  if (estado) {
    where.push('status = ?');
    params.push(estado);
  }
  const rows = db.prepare(`
    SELECT id, codigo_candidatura, nuit, nome_completo, email, telefone, carreira, nivel_academico, bi_numero, status, data_submissao
    FROM candidaturas ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY data_submissao DESC LIMIT 500
  `).all(...params);
  res.json({ success: true, candidaturas: rows });
});

const ESTADOS_CANDIDATURA = [
  'Submetida com Sucesso',
  'Em Análise Documental',
  'Aprovado na Análise Documental',
  'Aprovada na Análise Documental',
  'Admitido na Análise Documental',
  'Admitida na Análise Documental',
  'Convocado para Teste Escrito',
  'Convocada para Teste Escrito',
  'Aprovado no Teste Escrito',
  'Aprovada no Teste Escrito',
  'Reprovado no Teste Escrito',
  'Reprovada no Teste Escrito',
  'Convocado para Entrevista Profissional',
  'Convocada para Entrevista Profissional',
  'Entrevista Profissional',
  'Admitido',
  'Admitida',
  'Aprovado (Suplente)',
  'Aprovada (Suplente)',
  'Reprovado na Análise Documental',
  'Reprovada na Análise Documental',
  'Excluído na Análise Documental',
  'Excluída na Análise Documental',
  'Reprovado na Entrevista',
  'Reprovada na Entrevista',
  'Excluído na Entrevista',
  'Excluída na Entrevista',
  'Excluído',
  'Excluída'
];

app.post('/api/gestor/candidaturas/:id/estado', requireGestor, (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const estado = asTrimmedString(req.body?.estado, 80);
  const motivo = asTrimmedString(req.body?.motivo, 500);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ success: false, message: 'Candidatura inválida.' });
  }
  if (!ESTADOS_CANDIDATURA.includes(estado)) {
    return res.status(400).json({ success: false, message: 'Estado de candidatura inválido.' });
  }
  if ((estado.startsWith('Exclu') || estado.startsWith('Reprovad')) && motivo.length < 5) {
    return res.status(400).json({ success: false, message: 'Indique o fundamento da exclusão/reprovação.' });
  }

  const cand = db.prepare('SELECT codigo_candidatura, nome_completo, status FROM candidaturas WHERE id = ?').get(id);
  if (!cand) return res.status(404).json({ success: false, message: 'Candidatura não encontrada.' });

  const processoAnterior = obterProcesso(cand.codigo_candidatura);
  const verificacao = aplicarRegrasDeNegocio(
    { ...(processoAnterior || {}), status: estado },
    processoAnterior,
    req.session.user
  );
  if (verificacao.erro) {
    logAudit(req.session.user.nuit, 'ALTERAR_ESTADO_BLOQUEADO', `${cand.codigo_candidatura}: ${verificacao.erro}`);
    return res.status(verificacao.statusHttp || 403).json({ success: false, message: verificacao.erro });
  }

  db.prepare('UPDATE candidaturas SET status = ?, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?').run(estado, id);
  sincronizarEstadoNoJson(id, estado);
  logAudit(
    req.session.user.nuit,
    'ALTERAR_ESTADO_CANDIDATURA',
    `${cand.codigo_candidatura}: "${cand.status}" → "${estado}"${motivo ? ` (Fundamento: ${motivo})` : ''}`
  );
  appendAuditoriaEvento({
    operador: req.session.user.name,
    perfil: req.session.user.role,
    acao: 'Alteração de Estado Oficial',
    candidato: `${cand.nome_completo} (${cand.codigo_candidatura})`,
    estadoAnterior: cand.status,
    novoEstado: estado,
    motivo: motivo || `Decisão registada por ${req.session.user.name}`
  });
  res.json({ success: true, message: `Estado da candidatura ${cand.codigo_candidatura} actualizado para "${estado}".` });
});

// Verificação criptográfica no servidor para operações sensíveis (substitui senhas no código do cliente)
app.post('/api/gestor/autorizar-operacao', requireGestor, sensitiveLimiter, (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const scope = asTrimmedString(req.body?.scope, 40);
  const scopesPermitidos = ['eliminar_candidato', 'reset_geral', 'homologacao_final'];

  if (!scopesPermitidos.includes(scope)) {
    return res.status(400).json({ success: false, message: 'Âmbito de autorização inválido.' });
  }
  if (!password) {
    return res.status(400).json({ success: false, message: 'Introduza a palavra-passe de autorização.' });
  }

  const { user } = req.session;

  // Para eliminação permanente requerida por outro gestor, valida contra a senha de um Super Administrador (Técnico)
  if (scope === 'eliminar_candidato' && user.role !== 'super_admin') {
    const superAdmins = db.prepare("SELECT id, nuit, name, password FROM users WHERE role = 'super_admin'").all();
    const autorizador = superAdmins.find(sa => sa.password?.startsWith('$2') && bcrypt.compareSync(password, sa.password));
    if (!autorizador) {
      logAudit(user.nuit, 'AUTORIZACAO_ELIMINACAO_FALHOU', 'Senha de autorização do Técnico incorrecta');
      return res.status(403).json({
        success: false,
        message: 'Senha de autorização do Técnico (Super Administrador) incorrecta.'
      });
    }
    const authorizationToken = signChallengeToken({
      purpose: scope,
      userId: user.id,
      authorizedBy: autorizador.nuit
    }, 5 * 60 * 1000);
    logAudit(user.nuit, 'AUTORIZACAO_CONCEDIDA', `Eliminação autorizada por ${autorizador.nuit}`);
    return res.json({ success: true, authorizationToken });
  }

  if (scope === 'reset_geral' && !['super_admin', 'admin_principal', 'admin', 'gestor'].includes(user.role)) {
    return res.status(403).json({ success: false, message: 'Apenas DG-DGA ou Super Administrador podem executar reposição geral.' });
  }

  if (scope === 'homologacao_final' && !['super_admin', 'admin_principal', 'admin_juri', 'admin', 'gestor'].includes(user.role)) {
    return res.status(403).json({ success: false, message: 'Sem permissão regulamentar para desbloquear a homologação final.' });
  }

  const row = db.prepare('SELECT password FROM users WHERE id = ?').get(user.id);
  if (!row || !row.password?.startsWith('$2') || !bcrypt.compareSync(password, row.password)) {
    logAudit(user.nuit, 'AUTORIZACAO_FALHOU', `Senha incorrecta para âmbito ${scope}`);
    return res.status(403).json({ success: false, message: 'Senha de autorização incorrecta.' });
  }

  const authorizationToken = signChallengeToken({
    purpose: scope,
    userId: user.id
  }, 15 * 60 * 1000);
  logAudit(user.nuit, 'AUTORIZACAO_CONCEDIDA', `Operação ${scope} autorizada por ${user.nuit}`);
  return res.json({ success: true, authorizationToken });
});

// Processos completos usados pelas abas Inscritos e Avaliação dos Candidatos
app.get('/api/gestor/processos', requireGestor, (req, res) => {
  res.json({ success: true, processos: listarProcessos() });
});

function registarAlteracaoProcesso(userSession, processo, resultado) {
  const alvo = `${processo.codigoCandidatura} (${asTrimmedString(processo.nomeCompleto, 120)})`;
  if (resultado.criado) {
    logAudit(userSession.nuit, 'PROCESSO_CRIADO', `${alvo} registado com estado "${resultado.estadoNovo}"`);
  } else if (resultado.estadoAnterior !== resultado.estadoNovo) {
    const motivo = asTrimmedString(processo.deliberacaoJuri?.motivoExclusao || processo.deliberacaoJuri?.parecer, 300);
    logAudit(
      userSession.nuit,
      'ALTERAR_ESTADO_CANDIDATURA',
      `${alvo}: "${resultado.estadoAnterior}" → "${resultado.estadoNovo}"${motivo ? ` (Fundamento: ${motivo})` : ''}`
    );
    appendAuditoriaEvento({
      operador: userSession.name,
      perfil: userSession.role,
      acao: 'Deliberação / Avaliação Oficial',
      candidato: alvo,
      estadoAnterior: resultado.estadoAnterior,
      novoEstado: resultado.estadoNovo,
      motivo: motivo || `Decisão registada por ${userSession.name}`
    });
  }
}

app.put('/api/gestor/processos/:codigo', requireGestor, (req, res) => {
  const codigo = asTrimmedString(req.params.codigo, 40).toUpperCase();
  const processo = req.body?.processo;
  const erro = validarProcesso(processo);
  if (erro) return res.status(400).json({ success: false, message: erro });
  if (asTrimmedString(processo.codigoCandidatura, 40).toUpperCase() !== codigo) {
    return res.status(400).json({ success: false, message: 'O código do processo não corresponde ao endereço.' });
  }

  const processoAnterior = obterProcesso(codigo);
  const verificacao = aplicarRegrasDeNegocio(processo, processoAnterior, req.session.user);
  if (verificacao.erro) {
    logAudit(req.session.user.nuit, 'PROCESSO_ALTERACAO_BLOQUEADA', `${codigo}: ${verificacao.erro}`);
    return res.status(verificacao.statusHttp || 403).json({ success: false, message: verificacao.erro });
  }

  try {
    const resultado = gravarProcesso(verificacao.processo);
    registarAlteracaoProcesso(req.session.user, verificacao.processo, resultado);
    res.json({ success: true, criado: resultado.criado, processo: verificacao.processo });
  } catch (err) {
    console.error('Erro ao gravar processo:', err);
    res.status(500).json({ success: false, message: 'Não foi possível gravar o processo no servidor.' });
  }
});

app.post('/api/gestor/processos/importar', requireRoles('super_admin', 'admin_principal', 'admin_juri', 'admin', 'gestor'), (req, res) => {
  const lista = Array.isArray(req.body?.processos) ? req.body.processos.slice(0, 1000) : null;
  if (!lista) return res.status(400).json({ success: false, message: 'Lista de processos inválida.' });

  const invalidos = [];
  let importados = 0;
  const importar = db.transaction(() => {
    for (const p of lista) {
      const erro = validarProcesso(p);
      if (erro) {
        invalidos.push({ codigo: asTrimmedString(p?.codigoCandidatura, 40), erro });
        continue;
      }
      const codigo = asTrimmedString(p.codigoCandidatura, 40).toUpperCase();
      if (obterProcesso(codigo)) continue;
      gravarProcesso(p);
      importados += 1;
    }
  });

  try {
    importar();
    if (importados > 0) {
      logAudit(req.session.user.nuit, 'PROCESSOS_IMPORTADOS', `${importados} processo(s) sincronizados para o servidor`);
    }
    res.json({ success: true, importados, invalidos });
  } catch (err) {
    console.error('Erro ao importar processos:', err);
    res.status(500).json({ success: false, message: 'Não foi possível importar os processos.' });
  }
});

function handleEliminarProcesso(req, res) {
  const codigo = asTrimmedString(req.params.codigo, 40).toUpperCase();
  const { user } = req.session;

  // Apenas Super Administrador directamente, ou gestor com autorização criptográfica de Super Administrador
  if (user.role !== 'super_admin') {
    const authToken = asTrimmedString(req.body?.authorizationToken || req.get('x-authorization-token') || '', 600);
    const verifiedToken = authToken ? verifyChallengeToken(authToken, 'eliminar_candidato') : null;
    const isTokenForUser = verifiedToken && verifiedToken.userId === user.id;

    let passwordValid = false;
    if (!isTokenForUser) {
      const rawAuthPwd = typeof (req.body?.authPassword || req.get('x-tecnico-password')) === 'string'
        ? (req.body?.authPassword || req.get('x-tecnico-password'))
        : '';
      if (rawAuthPwd) {
        const superAdmins = db.prepare("SELECT password FROM users WHERE role = 'super_admin'").all();
        passwordValid = superAdmins.some(sa => sa.password?.startsWith('$2') && bcrypt.compareSync(rawAuthPwd, sa.password));
      }
    }

    if (!isTokenForUser && !passwordValid) {
      logAudit(user.nuit, 'ELIMINACAO_NAO_AUTORIZADA', `Tentativa de eliminar ${codigo} sem autorização do Técnico`);
      return res.status(403).json({
        success: false,
        message: 'A eliminação permanente requer autorização criptográfica do Super Administrador (Técnico).'
      });
    }
  }

  const removido = eliminarProcesso(codigo);
  if (!removido) return res.status(404).json({ success: false, message: 'Candidatura não encontrada.' });
  logAudit(user.nuit, 'PROCESSO_ELIMINADO', `${codigo} (${removido.nome_completo}) eliminado; estado anterior "${removido.status}"`);
  appendAuditoriaEvento({
    operador: user.name,
    perfil: user.role,
    acao: 'Eliminação Permanente de Perfil de Candidato',
    candidato: `${removido.nome_completo} (${codigo})`,
    estadoAnterior: removido.status,
    novoEstado: 'Perfil Eliminado Permanentemente',
    motivo: 'Exclusão administrativa autorizada pelo perfil técnico'
  });
  return res.json({ success: true });
}

app.delete('/api/gestor/processos/:codigo', requireGestor, handleEliminarProcesso);
app.post('/api/gestor/processos/:codigo/eliminar', requireGestor, handleEliminarProcesso);

// Reposição geral protegida por senha real na base de dados
app.post('/api/gestor/processos/repor-todos', requireRoles('super_admin', 'admin_principal', 'admin', 'gestor'), sensitiveLimiter, (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const { user } = req.session;
  const row = db.prepare('SELECT password FROM users WHERE id = ?').get(user.id);

  if (!row || !row.password?.startsWith('$2') || !bcrypt.compareSync(password, row.password)) {
    logAudit(user.nuit, 'RESET_GERAL_FALHOU', 'Senha de autorização incorrecta');
    return res.status(403).json({ success: false, message: 'Senha do gestor incorrecta. Operação cancelada por segurança.' });
  }

  try {
    db.transaction(() => {
      const rows = db.prepare('SELECT id, dados_json FROM candidaturas').all();
      const upd = db.prepare("UPDATE candidaturas SET status = 'Em Análise Documental', dados_json = ?, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?");
      for (const r of rows) {
        let nextJson = r.dados_json;
        if (r.dados_json) {
          try {
            const p = JSON.parse(r.dados_json);
            p.status = 'Em Análise Documental';
            p.faseAtual = 1;
            delete p.trancadoDefinitivo;
            delete p.homologacaoFinalAdminJuri;
            delete p.homologadoPrincipal;
            delete p.publicadoAoCandidato;
            delete p.parecerJuriPendente;
            delete p.juriHomologadoEm;
            delete p.admitidoPor;
            p.deliberacaoJuri = { decisao: 'Em Análise Documental', dataDeliberacao: null, operador: null, notaFinal: null, motivoExclusao: null, parecer: 'Processo reposto para triagem inicial.' };
            nextJson = JSON.stringify(p);
          } catch {}
        }
        upd.run(nextJson, r.id);
      }
    })();

    logAudit(user.nuit, 'RESET_GERAL_CONCLUIDO', `Todas as candidaturas repostas por ${user.nuit}`);
    appendAuditoriaEvento({
      operador: user.name,
      perfil: user.role,
      acao: 'Reposição Geral de Candidaturas',
      candidato: 'Todas as Candidaturas',
      estadoAnterior: 'Diversos Estados',
      novoEstado: 'Em Análise Documental (1ª Fase)',
      motivo: 'Reposição autorizada por autenticação segura no servidor'
    });
    return res.json({ success: true, message: 'Candidaturas repostas no estado inicial com autenticação verificada.' });
  } catch (err) {
    console.error('Erro na reposição geral:', err);
    return res.status(500).json({ success: false, message: 'Erro ao repor candidaturas no servidor.' });
  }
});

// Livro de Auditoria imutável no servidor
app.get('/api/gestor/auditoria', requireGestor, (req, res) => {
  const rows = db.prepare(`
    SELECT id, data_hora AS dataHora, operador, perfil, acao, candidato,
           estado_anterior AS estadoAnterior, novo_estado AS novoEstado, motivo, hash_integridade AS hashIntegridade
    FROM auditoria
    ORDER BY criado_em DESC, rowid DESC
    LIMIT 500
  `).all();
  res.json({ success: true, auditoria: rows });
});

app.post('/api/gestor/auditoria', requireGestor, (req, res) => {
  const acao = asTrimmedString(req.body?.acao, 140);
  const candidato = asTrimmedString(req.body?.candidato, 180);
  const estadoAnterior = asTrimmedString(req.body?.estadoAnterior, 120);
  const novoEstado = asTrimmedString(req.body?.novoEstado, 120);
  const motivo = asTrimmedString(req.body?.motivo, 400);

  if (!acao) {
    return res.status(400).json({ success: false, message: 'Acção obrigatória para registo de auditoria.' });
  }

  // O operador gravado é sempre o utilizador autenticado da sessão (impede falsificação)
  const id = appendAuditoriaEvento({
    operador: req.session.user.name,
    perfil: req.session.user.role,
    acao,
    candidato,
    estadoAnterior,
    novoEstado,
    motivo
  });
  return res.json({ success: true, id });
});

app.get('/api/gestor/estados', requireGestor, (req, res) => {
  res.json({ success: true, estados: ESTADOS_CANDIDATURA });
});

app.get('/api/gestor/acessos', requireGestor, (req, res) => {
  const filtro = asTrimmedString(req.query.filtro, 40);
  let where = '';
  if (filtro === 'falhas') where = "WHERE acao LIKE '%FALHOU%' OR acao LIKE '%BLOQUEADO%'";
  else if (filtro === 'gestao') {
    where = "WHERE acao IN ('LOGIN_GESTOR', 'ALTERAR_ESTADO_CANDIDATURA', 'ALTERAR_SENHA', 'LOGOUT', 'AUTORIZACAO_CONCEDIDA', 'RESET_GERAL_CONCLUIDO')";
  }
  const logs = db.prepare(`
    SELECT id, nuit, acao, detalhes, data_hora FROM logs_acesso ${where}
    ORDER BY id DESC LIMIT 300
  `).all();
  res.json({ success: true, logs });
});

// ==================== CANDIDATURAS E CONSULTA ====================
app.post('/api/candidaturas/solicitar', sensitiveLimiter, (req, res) => {
  const body = req.body || {};
  const session = resolveSession(req);
  const password = typeof body.password === 'string' ? body.password : '';

  // Se não cria conta nova com senha, exige sessão autenticada válida
  if (!password && !session) {
    return res.status(401).json({
      success: false,
      message: 'Autenticação obrigatória. Inicie sessão antes de submeter a candidatura.'
    });
  }

  const nuit = asTrimmedString(body.nuit, 9);
  const nomeCompleto = asTrimmedString(body.nomeCompleto, 150);
  const email = asTrimmedString(body.email, 120).toLowerCase();
  const telefone = asTrimmedString(body.telefone, 20);
  const bi = asTrimmedString(body.bi, 13).toUpperCase();
  const carreira = asTrimmedString(body.carreira, 150);
  const nivelAcademico = asTrimmedString(body.nivelAcademico, 80);

  if (!nuit || !nomeCompleto || !email || !telefone || !carreira) {
    return res.status(400).json({
      success: false,
      message: 'Todos os campos obrigatórios devem ser preenchidos.'
    });
  }
  if (!NUIT_REGEX.test(nuit)) {
    return res.status(400).json({ success: false, message: 'NUIT inválido: deve conter 9 dígitos.' });
  }
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ success: false, message: 'Endereço de e-mail inválido.' });
  }
  if (bi && !BI_REGEX.test(bi)) {
    return res.status(400).json({ success: false, message: 'BI inválido: 12 dígitos seguidos de 1 letra.' });
  }
  if (password) {
    const passwordError = validatePasswordPolicy(password);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }
  }

  try {
    const codigoCliente = asTrimmedString(body.codigoCandidatura, 40);
    const codigoCandidatura = /^SERNIC-2026-(REC-)?\d{5}$/.test(codigoCliente) &&
      !db.prepare('SELECT 1 FROM candidaturas WHERE codigo_candidatura = ?').get(codigoCliente)
      ? codigoCliente
      : `SERNIC-2026-${crypto.randomInt(10000, 100000)}`;

    // Regra estrita: cada candidato é único, sem repetições
    const existingCandidatura = db.prepare(`
      SELECT codigo_candidatura, bi_numero, nuit FROM candidaturas 
      WHERE nuit = ? OR (bi_numero IS NOT NULL AND bi_numero != '' AND upper(bi_numero) = ?)
    `).get(nuit, bi || '');

    if (existingCandidatura) {
      logAudit(nuit, 'TENTATIVA_DUPLICACAO', `Candidato tentou reinscrever-se. Já possui candidatura ${existingCandidatura.codigo_candidatura}`);
      return res.status(409).json({
        success: false,
        message: `Já existe uma candidatura registada no sistema para este candidato (Protocolo: ${existingCandidatura.codigo_candidatura}). Cada candidato é único e não são permitidas duplicações de candidaturas.`
      });
    }

    let createdToken = null;
    if (password) {
      const existingUser = db.prepare('SELECT id FROM users WHERE nuit = ? OR lower(email) = ? OR (bi IS NOT NULL AND upper(bi) = ?)').get(nuit, email, bi || '');
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Já existe uma conta registada com este NUIT, BI ou e-mail. Inicie sessão primeiro.'
        });
      }
      const insertUser = db.prepare(`
        INSERT INTO users (nuit, name, password, email, role, bi, telefone)
        VALUES (?, ?, ?, ?, 'candidate', ?, ?)
      `).run(nuit, nomeCompleto, bcrypt.hashSync(password, BCRYPT_ROUNDS), email, bi || null, telefone);
      createdToken = createSession(insertUser.lastInsertRowid, req);
    }

    // Processo completo enviado pelo formulário (remove campos reservados ao júri)
    const ESTADO_INICIAL = 'Em Análise Documental';
    let dadosJson = null;
    if (body.processo && !validarProcesso({ ...body.processo, codigoCandidatura })) {
      const limpo = limparProcessoDoCandidato(
        { ...body.processo, codigoCandidatura, nuit, nomeCompleto, email, telefone },
        ESTADO_INICIAL
      );
      dadosJson = JSON.stringify(limpo);
    }

    db.prepare(`
      INSERT INTO candidaturas (
        codigo_candidatura, nuit, nome_completo, email, telefone, carreira, nivel_academico, bi_numero, status,
        dados_json, atualizado_em
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(
      codigoCandidatura,
      nuit,
      nomeCompleto,
      email,
      telefone,
      carreira,
      nivelAcademico || 'Médio / Superior',
      bi || '',
      ESTADO_INICIAL,
      dadosJson
    );

    const actorNuit = session?.user?.nuit || nuit;
    logAudit(actorNuit, 'NOVA_CANDIDATURA', `Candidatura ${codigoCandidatura} registada para ${carreira}`);
    appendAuditoriaEvento({
      operador: session?.user?.name || nomeCompleto,
      perfil: session?.user?.role || 'candidate',
      acao: 'Nova Inscrição no Concurso',
      candidato: `${nomeCompleto} (${codigoCandidatura})`,
      estadoAnterior: 'Sem inscrição',
      novoEstado: ESTADO_INICIAL,
      motivo: `Submissão oficial validada para ${carreira}`
    });

    return res.json({
      success: true,
      message: 'Candidatura registada com sucesso no sistema oficial!',
      codigoCandidatura,
      token: createdToken || undefined,
      detalhes: {
        nuit,
        nome: nomeCompleto,
        carreira,
        protocolo: codigoCandidatura
      }
    });
  } catch (err) {
    console.error('Erro ao registar candidatura:', err);
    return res.status(500).json({
      success: false,
      message: 'Ocorreu um erro ao submeter a candidatura.'
    });
  }
});

// Recuperar senha (sem fuga de códigos OTP na resposta HTTP e sem enumeração)
app.post('/api/auth/recuperar-senha', sensitiveLimiter, (req, res) => {
  const identifier = asTrimmedString(req.body?.identifier, 120);

  if (!identifier) {
    return res.status(400).json({
      success: false,
      message: 'Informe o NUIT ou o E-mail registado.'
    });
  }

  try {
    const user = db.prepare(`
      SELECT id, nuit, name, email FROM users WHERE nuit = ? OR lower(email) = lower(?)
    `).get(identifier, identifier);

    if (user) {
      const code = String(crypto.randomInt(100000, 1000000));
      db.prepare(`
        INSERT INTO otp_desafios (identificador, finalidade, codigo_hash, dados_json, tentativas, expira_em)
        VALUES (?, 'recuperar_senha', ?, NULL, 0, ?)
        ON CONFLICT(identificador) DO UPDATE SET
          codigo_hash = excluded.codigo_hash,
          tentativas = 0,
          expira_em = excluded.expira_em
      `).run(user.nuit, hmacDigest(code), Date.now() + 15 * 60 * 1000);
      logAudit(user.nuit, 'RECUPERACAO_SENHA', 'Desafio de recuperação gerado com expiração de 15 min');
    } else {
      logAudit(identifier, 'RECUPERACAO_SENHA_DESCONHECIDO', 'Pedido para identificador inexistente');
    }

    return res.json({
      success: true,
      message: 'Se existir uma conta associada a estes dados, as instruções de redefinição foram processadas para o contacto registado.'
    });
  } catch (err) {
    console.error('Erro na recuperação:', err);
    return res.status(500).json({
      success: false,
      message: 'Erro no servidor ao processar recuperação de senha.'
    });
  }
});

// Obter configurações de tema/idioma (leitura pública segura)
app.get('/api/settings', (req, res) => {
  try {
    const rows = db.prepare("SELECT chave, valor FROM configuracoes WHERE chave IN ('theme', 'customColor', 'language', 'randomColors')").all();
    const config = {};
    rows.forEach(r => {
      try {
        config[r.chave] = JSON.parse(r.valor);
      } catch {
        config[r.chave] = r.valor;
      }
    });
    res.json({ success: true, config });
  } catch {
    res.json({ success: true, config: {} });
  }
});

// Alterar configurações globais exige perfil de gestão autorizado
app.post('/api/settings', requireRoles('super_admin', 'admin_principal', 'admin', 'gestor'), (req, res) => {
  const { theme, customColor, language, randomColors } = req.body || {};

  if (
    (theme !== undefined && !['default_red', 'dark', 'light'].includes(theme)) ||
    (customColor !== undefined && !(typeof customColor === 'string' && HEX_COLOR_REGEX.test(customColor))) ||
    (language !== undefined && !['pt', 'en'].includes(language)) ||
    (randomColors !== undefined && typeof randomColors !== 'boolean')
  ) {
    return res.status(400).json({ success: false, message: 'Configuração inválida.' });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO configuracoes (chave, valor, atualizado_em)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor, atualizado_em = CURRENT_TIMESTAMP
    `);

    if (theme !== undefined) stmt.run('theme', JSON.stringify(theme));
    if (customColor !== undefined) stmt.run('customColor', JSON.stringify(customColor));
    if (language !== undefined) stmt.run('language', JSON.stringify(language));
    if (randomColors !== undefined) stmt.run('randomColors', JSON.stringify(randomColors));

    logAudit(req.session.user.nuit, 'SETTINGS_ACTUALIZADO', 'Definições globais actualizadas');
    res.json({ success: true, message: 'Configurações guardadas com sucesso!' });
  } catch {
    res.status(500).json({ success: false, message: 'Erro ao guardar configurações.' });
  }
});

// Obter Vagas e Concursos Oficiais
app.get('/api/vagas', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM vagas ORDER BY data_abertura DESC').all();
    const vagas = rows.map(r => ({
      id: r.id,
      codigoEdital: r.codigo_edital,
      titulo: r.titulo,
      carreira: r.carreira,
      regime: r.regime,
      vagas: r.vagas,
      local: r.local,
      dataAbertura: r.data_abertura,
      dataLimite: r.data_limite,
      status: r.status,
      remuneracao: r.remuneracao
    }));
    res.json({ success: true, vagas });
  } catch (err) {
    console.error('Erro ao consultar vagas:', err);
    res.status(500).json({ success: false, message: 'Erro ao consultar vagas.' });
  }
});

// Obter Listas Públicas Publicadas
app.get('/api/listas-publicadas', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM listas_publicadas ORDER BY data_publicacao DESC').all();
    const listas = rows.map(r => ({
      id: r.id,
      edital: r.edital,
      vagaTitulo: r.vaga_titulo,
      tipo: r.tipo,
      tituloLista: r.titulo_lista,
      dataPublicacao: r.data_publicacao,
      totalCandidatos: r.total_candidatos,
      arquivoNome: r.arquivo_nome,
      arquivoTamanho: r.arquivo_tamanho,
      observacoes: r.observacoes
    }));
    res.json({ success: true, listas });
  } catch (err) {
    console.error('Erro ao consultar listas publicadas:', err);
    res.status(500).json({ success: false, message: 'Erro ao consultar listas publicadas.' });
  }
});

// Consultar Candidatura com dupla verificação obrigatória (ou sessão autenticada) e mascaramento de dados pessoais
app.get('/api/candidaturas/consulta', sensitiveLimiter, (req, res) => {
  const codigo = asTrimmedString(req.query.codigo, 40).toUpperCase();
  const bi = asTrimmedString(req.query.bi, 13).toUpperCase();
  const session = resolveSession(req);

  try {
    // Caso 1: Utilizador autenticado (gestor ou o próprio candidato)
    if (session) {
      if (isGestorRole(session.user.role)) {
        if (!codigo && !bi) {
          return res.status(400).json({ success: false, message: 'Informe o código da candidatura ou o número do BI.' });
        }
        const row = codigo && bi
          ? db.prepare('SELECT * FROM candidaturas WHERE upper(codigo_candidatura) = ? AND upper(bi_numero) = ?').get(codigo, bi)
          : codigo
            ? db.prepare('SELECT * FROM candidaturas WHERE upper(codigo_candidatura) = ?').get(codigo)
            : db.prepare('SELECT * FROM candidaturas WHERE upper(bi_numero) = ?').get(bi);
        if (!row) return res.status(404).json({ success: false, message: 'Nenhuma candidatura encontrada com os dados fornecidos.' });
        return res.json({ success: true, candidatura: obterProcesso(row.codigo_candidatura) });
      }

      // Candidato autenticado: apenas consulta os seus próprios processos ou mediante dupla verificação
      const ownRow = codigo
        ? db.prepare('SELECT * FROM candidaturas WHERE upper(codigo_candidatura) = ? AND nuit = ?').get(codigo, session.user.nuit)
        : db.prepare('SELECT * FROM candidaturas WHERE nuit = ? ORDER BY data_submissao DESC').get(session.user.nuit);
      if (ownRow) {
        return res.json({ success: true, candidatura: obterProcesso(ownRow.codigo_candidatura) });
      }
    }

    // Caso 2: Consulta anónima exige obrigatoriamente AMBOS os identificadores exactos (Protocolo + BI)
    if (!codigo || !bi) {
      return res.status(400).json({
        success: false,
        message: 'Por segurança, informe simultaneamente o N.º de Candidatura e o Bilhete de Identidade (BI).'
      });
    }

    const row = db.prepare(`
      SELECT * FROM candidaturas
      WHERE upper(codigo_candidatura) = ? AND upper(bi_numero) = ?
    `).get(codigo, bi);

    if (!row) {
      return res.status(404).json({ success: false, message: 'Nenhuma candidatura encontrada com o protocolo e BI fornecidos.' });
    }

    const processo = obterProcesso(row.codigo_candidatura);
    return res.json({ success: true, candidatura: limparParaConsultaPublica(processo) });
  } catch (err) {
    console.error('Erro ao consultar candidatura:', err);
    return res.status(500).json({ success: false, message: 'Erro ao consultar candidatura.' });
  }
});

app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'Recurso não encontrado.' });
});

app.use((err, req, res, next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Pedido demasiado grande.' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Pedido mal formatado.' });
  }
  console.error('Erro não tratado:', err);
  res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
});

purgeExpiredSessions();
setInterval(purgeExpiredSessions, 15 * 60 * 1000).unref();

// Exportar app para testes de verificação; iniciar servidor HTTP quando executado directamente
const currentFilePath = path.resolve(fileURLToPath(import.meta.url));
const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
const isMainModule = Boolean(invokedPath && currentFilePath === invokedPath);
if (isMainModule) {
  app.listen(PORT, () => {
    console.log(`[SERNIC Backend] Servidor activo na porta ${PORT} com base de dados SQLite.`);
  });
}

export default app;
