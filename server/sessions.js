import crypto from 'crypto';
import db from './db.js';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const IDLE_TIMEOUT_MS = 60 * 60 * 1000;
const MAX_SESSIONS_PER_USER = 5;
const MAX_LOGIN_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

let cachedSecret = null;

export function getServerSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) {
    return process.env.SESSION_SECRET;
  }
  if (cachedSecret) return cachedSecret;

  const row = db.prepare("SELECT valor FROM configuracoes WHERE chave = 'session_hmac_secret'").get();
  if (row?.valor && row.valor.length >= 64) {
    cachedSecret = row.valor;
    return cachedSecret;
  }

  const generated = crypto.randomBytes(48).toString('hex');
  db.prepare(`
    INSERT INTO configuracoes (chave, valor, atualizado_em)
    VALUES ('session_hmac_secret', ?, CURRENT_TIMESTAMP)
    ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor, atualizado_em = CURRENT_TIMESTAMP
  `).run(generated);
  cachedSecret = generated;
  return cachedSecret;
}

export function hmacDigest(value) {
  return crypto.createHmac('sha256', getServerSecret()).update(String(value)).digest('hex');
}

export function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

export function signChallengeToken(payload, ttlMs = 20 * 60 * 1000) {
  const data = { ...payload, exp: Date.now() + ttlMs, nonce: crypto.randomBytes(12).toString('hex') };
  const encoded = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getServerSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyChallengeToken(token, expectedPurpose) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getServerSecret()).update(encoded).digest('base64url');
  if (!safeEqualHex(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (expectedPurpose && parsed.purpose !== expectedPurpose) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isGestorRole(role) {
  return role === 'admin' ||
         role === 'gestor' ||
         role === 'admin_principal' ||
         role === 'super_admin' ||
         role === 'admin_juri' ||
         role === 'juri' ||
         role === 'usuario';
}

export function createSession(userId, req = null) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const uaHash = req?.get?.('user-agent') ? hmacDigest(req.get('user-agent')).slice(0, 32) : null;

  db.prepare(`
    INSERT INTO sessoes (token_hash, user_id, criada_em, expira_em, ultimo_acesso, ua_hash)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(hmacDigest(token), userId, now, now + SESSION_TTL_MS, now, uaHash);

  // Limita sessões activas concorrentes por utilizador (revoga as mais antigas)
  const excess = db.prepare(`
    SELECT token_hash FROM sessoes
    WHERE user_id = ?
    ORDER BY ultimo_acesso DESC
    LIMIT -1 OFFSET ?
  `).all(userId, MAX_SESSIONS_PER_USER);

  if (excess.length > 0) {
    const del = db.prepare('DELETE FROM sessoes WHERE token_hash = ?');
    for (const row of excess) del.run(row.token_hash);
  }

  return token;
}

export function destroySession(token) {
  if (token) db.prepare('DELETE FROM sessoes WHERE token_hash = ?').run(hmacDigest(token));
}

export function destroyUserSessions(userId, exceptToken) {
  if (exceptToken) {
    db.prepare('DELETE FROM sessoes WHERE user_id = ? AND token_hash != ?').run(userId, hmacDigest(exceptToken));
  } else {
    db.prepare('DELETE FROM sessoes WHERE user_id = ?').run(userId);
  }
}

function getBearerToken(req) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer ([a-f0-9]{64})$/i);
  return match ? match[1] : null;
}

export function resolveSession(req) {
  const token = getBearerToken(req);
  if (!token) return null;

  const now = Date.now();
  const digest = hmacDigest(token);
  const row = db.prepare(`
    SELECT s.token_hash, s.expira_em, s.ultimo_acesso, s.ua_hash,
           u.id, u.nuit, u.name, u.email, u.role, u.bi, u.telefone, u.provincia, u.google_verified, u.created_at
    FROM sessoes s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(digest);

  if (!row) return null;
  if (row.expira_em <= now || now - row.ultimo_acesso > IDLE_TIMEOUT_MS) {
    db.prepare('DELETE FROM sessoes WHERE token_hash = ?').run(row.token_hash);
    return null;
  }

  db.prepare('UPDATE sessoes SET ultimo_acesso = ? WHERE token_hash = ?').run(now, row.token_hash);
  const { token_hash, expira_em, ultimo_acesso, ua_hash, ...user } = row;
  return { token, user };
}

export function requireAuth(req, res, next) {
  const session = resolveSession(req);
  if (!session) {
    return res.status(401).json({ success: false, message: 'Sessão inválida ou expirada. Inicie sessão novamente.' });
  }
  req.session = session;
  next();
}

export function requireGestor(req, res, next) {
  requireAuth(req, res, () => {
    if (!isGestorRole(req.session.user.role)) {
      return res.status(403).json({ success: false, message: 'Acesso reservado à Direcção de Recursos Humanos e ao Júri.' });
    }
    next();
  });
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    requireAuth(req, res, () => {
      if (!roles.includes(req.session.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'O seu perfil não possui autorização regulamentar para executar esta operação.'
        });
      }
      next();
    });
  };
}

export function checkLoginLockout(key) {
  const now = Date.now();
  const row = db.prepare('SELECT tentativas, bloqueado_ate FROM login_tentativas WHERE chave = ?').get(key);
  if (!row) return { blocked: false, retryAfterSec: 0 };
  if (row.bloqueado_ate > now) {
    return { blocked: true, retryAfterSec: Math.ceil((row.bloqueado_ate - now) / 1000) };
  }
  if (row.bloqueado_ate > 0 && row.bloqueado_ate <= now) {
    db.prepare('DELETE FROM login_tentativas WHERE chave = ?').run(key);
  }
  return { blocked: false, retryAfterSec: 0 };
}

export function recordLoginFailure(key) {
  const now = Date.now();
  const existing = db.prepare('SELECT tentativas FROM login_tentativas WHERE chave = ?').get(key);
  const nextCount = (existing?.tentativas || 0) + 1;
  const blockedUntil = nextCount >= MAX_LOGIN_FAILURES ? now + LOCKOUT_MS : 0;

  db.prepare(`
    INSERT INTO login_tentativas (chave, tentativas, bloqueado_ate, atualizado_em)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(chave) DO UPDATE SET
      tentativas = excluded.tentativas,
      bloqueado_ate = excluded.bloqueado_ate,
      atualizado_em = excluded.atualizado_em
  `).run(key, nextCount, blockedUntil, now);

  return { attempts: nextCount, blocked: blockedUntil > now };
}

export function clearLoginFailures(key) {
  db.prepare('DELETE FROM login_tentativas WHERE chave = ?').run(key);
}

export function purgeExpiredSessions() {
  const now = Date.now();
  db.prepare('DELETE FROM sessoes WHERE expira_em <= ? OR ultimo_acesso < ?')
    .run(now, now - IDLE_TIMEOUT_MS);
  db.prepare('DELETE FROM login_tentativas WHERE atualizado_em < ?').run(now - 24 * 60 * 60 * 1000);
  db.prepare('DELETE FROM otp_desafios WHERE expira_em <= ?').run(now);
}
