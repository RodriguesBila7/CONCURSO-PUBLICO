import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { BCRYPT_ROUNDS, validatePasswordPolicy } from './security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'sernic_concurso.sqlite');

const adminNuit = process.env.ADMIN_RESET_NUIT || '123922328';
const adminPassword = process.env.ADMIN_RESET_PASSWORD || process.argv[2] || '';
const adminName = process.env.ADMIN_RESET_NAME || 'Director Geral e Director Geral Adjunto (DG-DGA)';
const adminEmail = process.env.ADMIN_RESET_EMAIL || 'drh@sernic.gov.mz';

const policy = validatePasswordPolicy(adminPassword);
if (!policy.valid) {
  console.error('Uso seguro: ADMIN_RESET_PASSWORD="<SenhaForte>" node server/reset-admin-credentials.js');
  console.error(`Motivo: ${policy.message}`);
  process.exit(1);
}

const db = new Database(dbPath);
const existingAdmin = db.prepare("SELECT id FROM users WHERE nuit = ? OR role = 'admin_principal' LIMIT 1").get(adminNuit);
const passwordHash = bcrypt.hashSync(adminPassword, BCRYPT_ROUNDS);

if (existingAdmin) {
  db.prepare(`
    UPDATE users
    SET nuit = ?, name = ?, password = ?, email = ?, role = 'admin_principal'
    WHERE id = ?
  `).run(adminNuit, adminName, passwordHash, adminEmail, existingAdmin.id);
} else {
  db.prepare(`
    INSERT INTO users (nuit, name, password, email, role)
    VALUES (?, ?, ?, ?, 'admin_principal')
  `).run(adminNuit, adminName, passwordHash, adminEmail);
}

const admin = db.prepare('SELECT id, nuit, name, email, role FROM users WHERE nuit = ?').get(adminNuit);
if (!admin) {
  console.error('Erro ao verificar o utilizador administrador na base de dados.');
  db.close();
  process.exit(1);
}

console.log(`Credenciais actualizadas com sucesso para ${admin.nuit} (${admin.role}).`);
db.close();
