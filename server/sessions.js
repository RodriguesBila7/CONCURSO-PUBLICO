import crypto from 'crypto';
import { dbAll, dbGet, dbRun } from './db-adapter.js';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const IDLE_TIMEOUT_MS = 60 * 60 * 1000;
const MAX_SESSIONS_PER_USER = 5;
const MAX_LOGIN_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

let cachedSecret = null;

export async function getServerSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) {
    return process.env.SESSION_SECRET;
  }
  if (cachedSecret) return cachedSecret;

  const row = await dbGet("SELECT valor FROM configuracoes WHERE chave = 'session_hmac_secret'");
  if (row?.valor && row.valor.length >= 64) {
    cachedSecret = row.valor;
    return cachedSecret;
  }

  const generated = crypto.randomBytes(48).toString('hex');
  await dbRun(`
    INSERT INTO configuracoes (chave, valor, atualizado_em)
    VALUES ('session_hmac_secret', ?, CURRENT_TIMESTAMP)
    ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor, atualizado_em = CURRENT_TIMESTAMP
  `, [generated]);
  cachedSecret = generated;
  return cachedSecret;
}

export async function hmacDigest(value) {
  const secret = await getServerSecret();
  return crypto.createHmac('sha256', secret).update(String(value)).digest('hex');
}

export function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

export async function signChallengeToken(payload, ttlMs = 20 * 60 * 1000) {
  const secret = await getServerSecret();
  const data = { ...payload, exp: Date.now() + ttlMs, nonce: crypto.randomBytes(12).toString('hex') };
  const encoded = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export async function verifyChallengeToken(token, expectedPurpose) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const secret = await getServerSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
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

export async function createSession(userId, req = null) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const uaHash = req?.get?.('user-agent') ? (await hmacDigest(req.get('user-agent'))).slice(0, 32) : null;
  const tokenHash = await hmacDigest(token);

  await dbRun(`
    INSERT INTO sessoes (token_hash, user_id, criada_em, expira_em, ultimo_acesso, ua_hash)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [tokenHash, userId, now, now + SESSION_TTL_MS, now, uaHash]);

  // Limita sessões activas concorrentes por utilizador (revoga as mais antigas)
  const excess = await dbAll(`
    SELECT token_hash FROM sessoes
    WHERE user_id = ?
    ORDER BY ultimo_acesso DESC
    LIMIT 100 OFFSET ?
  `, [userId, MAX_SESSIONS_PER_USER]);

  for (const row of excess) {
    await dbRun('DELETE FROM sessoes WHERE token_hash = ?', [row.token_hash]);
  }

  return token;
}

export async function destroySession(token) {
  if (token) {
    const digest = await hmacDigest(token);
    await dbRun('DELETE FROM sessoes WHERE token_hash = ?', [digest]);
  }
}

export async function destroyUserSessions(userId, exceptToken) {
  if (exceptToken) {
    const digest = await hmacDigest(exceptToken);
    await dbRun('DELETE FROM sessoes WHERE user_id = ? AND token_hash != ?', [userId, digest]);
  } else {
    await dbRun('DELETE FROM sessoes WHERE user_id = ?', [userId]);
  }
}

function getBearerToken(req) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer ([a-f0-9]{64})$/i);
  return match ? match[1] : null;
}

export async function resolveSession(req) {
  const token = getBearerToken(req);
  if (!token) return null;

  const now = Date.now();
  const digest = await hmacDigest(token);
  const row = await dbGet(`
    SELECT s.token_hash, s.expira_em, s.ultimo_acesso, s.ua_hash,
           u.id, u.nuit, u.name, u.email, u.role, u.bi, u.telefone, u.provincia, u.google_verified, u.created_at
    FROM sessoes s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `, [digest]);

  if (!row) return null;
  if (Number(row.expira_em) <= now || now - Number(row.ultimo_acesso) > IDLE_TIMEOUT_MS) {
    await dbRun('DELETE FROM sessoes WHERE token_hash = ?', [row.token_hash]);
    return null;
  }

  await dbRun('UPDATE sessoes SET ultimo_acesso = ? WHERE token_hash = ?', [now, row.token_hash]);
  const { token_hash: _t, expira_em: _e, ultimo_acesso: _u, ua_hash: _ua, ...user } = row;
  return { token, user };
}

export async function requireAuth(req, res, next) {
  try {
    const session = await resolveSession(req);
    if (!session) {
      return res.status(401).json({ success: false, message: 'Sessão inválida ou expirada. Inicie sessão novamente.' });
    }
    req.session = session;
    next();
  } catch (err) {
    next(err);
  }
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

export async function checkLoginLockout(key) {
  const now = Date.now();
  const row = await dbGet('SELECT tentativas, bloqueado_ate FROM login_tentativas WHERE chave = ?', [key]);
  if (!row) return { blocked: false, retryAfterSec: 0 };
  const blockedUntil = Number(row.bloqueado_ate || 0);
  if (blockedUntil > now) {
    return { blocked: true, retryAfterSec: Math.ceil((blockedUntil - now) / 1000) };
  }
  if (blockedUntil > 0 && blockedUntil <= now) {
    await dbRun('DELETE FROM login_tentativas WHERE chave = ?', [key]);
  }
  return { blocked: false, retryAfterSec: 0 };
}

export async function recordLoginFailure(key) {
  const now = Date.now();
  const existing = await dbGet('SELECT tentativas FROM login_tentativas WHERE chave = ?', [key]);
  const nextCount = Number(existing?.tentativas || 0) + 1;
  const blockedUntil = nextCount >= MAX_LOGIN_FAILURES ? now + LOCKOUT_MS : 0;

  await dbRun(`
    INSERT INTO login_tentativas (chave, tentativas, bloqueado_ate, atualizado_em)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(chave) DO UPDATE SET
      tentativas = excluded.tentativas,
      bloqueado_ate = excluded.bloqueado_ate,
      atualizado_em = excluded.atualizado_em
  `, [key, nextCount, blockedUntil, now]);

  return { attempts: nextCount, blocked: blockedUntil > now };
}

export async function clearLoginFailures(key) {
  await dbRun('DELETE FROM login_tentativas WHERE chave = ?', [key]);
}

export async function purgeExpiredSessions() {
  const now = Date.now();
  await dbRun('DELETE FROM sessoes WHERE expira_em <= ? OR ultimo_acesso < ?', [now, now - IDLE_TIMEOUT_MS]);
  await dbRun('DELETE FROM login_tentativas WHERE atualizado_em < ?', [now - 24 * 60 * 60 * 1000]);
  await dbRun('DELETE FROM otp_desafios WHERE expira_em <= ?', [now]);
}
