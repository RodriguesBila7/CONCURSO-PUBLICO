import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carregar variáveis do ficheiro .env da raiz (sem sobrescrever variáveis já definidas no sistema)
(function loadEnvFile() {
  try {
    const envPath = path.resolve(__dirname, '..', '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignora caso o ficheiro .env não exista ou seja ilegível
  }
})();

export const BCRYPT_ROUNDS = 12;

const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'https://concurso-publico-eta.vercel.app',
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : [])
];

export const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean)
  .concat(DEFAULT_ORIGINS);

export function corsOptions() {
  return {
    origin(origin, callback) {
      // Pedidos sem Origin (mesma origem via proxy do Vite, ferramentas locais) são permitidos
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Tecnico-Password', 'X-Authorization-Token'],
    maxAge: 600
  };
}

export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Pragma', 'no-cache');
  if (req.secure || req.get('x-forwarded-proto') === 'https' || process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

export function createRateLimiter({ windowMs, max, keyFn = req => req.ip, message }) {
  const hits = new Map();

  if (!process.env.VERCEL) {
    const sweep = setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of hits) {
        if (entry.resetAt <= now) hits.delete(key);
      }
    }, windowMs);
    sweep.unref();
  }

  return function rateLimit(req, res, next) {
    const key = keyFn(req);
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, max - entry.count)));

    if (entry.count > max) {
      res.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ success: false, message });
    }
    next();
  };
}

export function asTrimmedString(value, maxLength = 200) {
  if (typeof value !== 'string') return '';
  // Remove caracteres de controlo ASCII (preserva texto normal)
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NUIT_REGEX = /^\d{9}$/;
export const BI_REGEX = /^\d{12}[A-Za-z]$/;
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

const WEAK_PASSWORDS = new Set([
  '12345678',
  '123456789',
  'password',
  'password123',
  'admin123',
  'admin2026',
  'sernic2026',
  'buenaverte',
  'buenaverte7',
  'gestor123',
  'tecnico123',
  'qwerty123',
  'abc12345'
]);

export function validatePasswordPolicy(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'A senha deve ter no mínimo 8 caracteres.';
  }
  if (password.length > 128) return 'A senha não pode exceder 128 caracteres.';
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return 'A senha deve conter letras maiúsculas, minúsculas e números.';
  }
  if (WEAK_PASSWORDS.has(password.trim().toLowerCase())) {
    return 'Esta senha é demasiado comum. Escolha uma combinação mais segura.';
  }
  return null;
}
