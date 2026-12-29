import bcrypt from 'bcryptjs';
import { neon } from '@neondatabase/serverless';

export const isPostgres = () => Boolean(process.env.DATABASE_URL);

let pgClient = null;
let sqliteDb = null;
let readyPromise = null;

function getPg() {
  if (!pgClient) {
    pgClient = neon(process.env.DATABASE_URL);
  }
  return pgClient;
}

async function getSqlite() {
  if (!sqliteDb) {
    const mod = await import('./db.js');
    sqliteDb = mod.default;
  }
  return sqliteDb;
}

function toPgPlaceholders(sql) {
  let out = '';
  let idx = 0;
  let inSingle = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      if (inSingle && sql[i + 1] === "'") {
        out += "''";
        i++;
        continue;
      }
      inSingle = !inSingle;
      out += ch;
    } else if (ch === '?' && !inSingle) {
      idx += 1;
      out += `$${idx}`;
    } else {
      out += ch;
    }
  }
  return out;
}

export async function dbAll(sql, params = []) {
  await ensureDbReady();
  if (isPostgres()) {
    const rows = await getPg().query(toPgPlaceholders(sql), params);
    return Array.isArray(rows) ? rows : [];
  }
  const db = await getSqlite();
  return db.prepare(sql).all(...params);
}

export async function dbGet(sql, params = []) {
  await ensureDbReady();
  if (isPostgres()) {
    const rows = await getPg().query(toPgPlaceholders(sql), params);
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : undefined;
  }
  const db = await getSqlite();
  return db.prepare(sql).get(...params);
}

export async function dbRun(sql, params = []) {
  await ensureDbReady();
  if (isPostgres()) {
    await getPg().query(toPgPlaceholders(sql), params);
    return { changes: 1 };
  }
  const db = await getSqlite();
  return db.prepare(sql).run(...params);
}

export async function dbInsertReturningId(sql, params = []) {
  await ensureDbReady();
  if (isPostgres()) {
    const pgSql = `${toPgPlaceholders(sql.trim().replace(/;$/, ''))} RETURNING id`;
    const rows = await getPg().query(pgSql, params);
    return rows?.[0]?.id ?? null;
  }
  const db = await getSqlite();
  const info = db.prepare(sql).run(...params);
  return info.lastInsertRowid ?? null;
}

async function rawPg(sql, params = []) {
  return getPg().query(sql, params);
}

async function initPostgres() {
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      nuit TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password TEXT NOT NULL,
      email TEXT,
      role TEXT DEFAULT 'candidate',
      bi TEXT,
      telefone TEXT,
      provincia TEXT,
      google_verified INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS candidaturas (
      id SERIAL PRIMARY KEY,
      codigo_candidatura TEXT UNIQUE NOT NULL,
      nuit TEXT NOT NULL,
      nome_completo TEXT NOT NULL,
      email TEXT NOT NULL,
      telefone TEXT NOT NULL,
      carreira TEXT NOT NULL,
      nivel_academico TEXT NOT NULL,
      bi_numero TEXT,
      status TEXT DEFAULT 'Submetida',
      dados_json TEXT,
      data_submissao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      atualizado_em TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS vagas (
      id TEXT PRIMARY KEY,
      codigo_edital TEXT NOT NULL,
      titulo TEXT NOT NULL,
      carreira TEXT NOT NULL,
      regime TEXT NOT NULL,
      vagas INTEGER NOT NULL,
      local TEXT NOT NULL,
      data_abertura TEXT NOT NULL,
      data_limite TEXT NOT NULL,
      status TEXT DEFAULT 'Aberto',
      remuneracao TEXT,
      requisitos_gerais TEXT,
      requisitos_especificos TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS listas_publicadas (
      id TEXT PRIMARY KEY,
      edital TEXT NOT NULL,
      vaga_titulo TEXT NOT NULL,
      tipo TEXT NOT NULL,
      titulo_lista TEXT NOT NULL,
      data_publicacao TEXT NOT NULL,
      total_candidatos INTEGER NOT NULL,
      arquivo_nome TEXT,
      arquivo_tamanho TEXT,
      observacoes TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS configuracoes (
      chave TEXT PRIMARY KEY,
      valor TEXT NOT NULL,
      atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS logs_acesso (
      id SERIAL PRIMARY KEY,
      nuit TEXT,
      acao TEXT NOT NULL,
      detalhes TEXT,
      data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS sessoes (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      criada_em BIGINT NOT NULL,
      expira_em BIGINT NOT NULL,
      ultimo_acesso BIGINT NOT NULL,
      ua_hash TEXT
    )`,
    `CREATE INDEX IF NOT EXISTS idx_sessoes_user ON sessoes(user_id)`,
    `CREATE TABLE IF NOT EXISTS login_tentativas (
      chave TEXT PRIMARY KEY,
      tentativas INTEGER NOT NULL DEFAULT 0,
      bloqueado_ate BIGINT NOT NULL DEFAULT 0,
      atualizado_em BIGINT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS otp_desafios (
      identificador TEXT PRIMARY KEY,
      finalidade TEXT NOT NULL,
      codigo_hash TEXT NOT NULL,
      dados_json TEXT,
      tentativas INTEGER NOT NULL DEFAULT 0,
      expira_em BIGINT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS auditoria (
      id TEXT PRIMARY KEY,
      seq SERIAL,
      data_hora TEXT NOT NULL,
      operador TEXT NOT NULL,
      perfil TEXT,
      acao TEXT NOT NULL,
      candidato TEXT,
      estado_anterior TEXT,
      novo_estado TEXT,
      motivo TEXT,
      hash_integridade TEXT,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  for (const stmt of statements) {
    await rawPg(stmt);
  }

  // Garante coluna seq caso a tabela auditoria tenha sido criada anteriormente
  try {
    await rawPg(`ALTER TABLE auditoria ADD COLUMN IF NOT EXISTS seq SERIAL`);
  } catch {
    // Ignora se já existir
  }

  // Seed oficial de utilizadores (ON CONFLICT preserva senhas já alteradas)
  const officialUsers = [
    ['100234567', 'Armando Carlos Mondlane', 'sernic2026', 'armando.carlos@concurso.mz', 'candidate'],
    ['candidato', 'Maria Helena Nhantumbo', '123456', 'm.nhantumbo@concurso.mz', 'candidate'],
    ['123922328', 'Director Geral e Director Geral Adjunto (DG-DGA)', 'buenaverte7', 'dg.dga@sernic.gov.mz', 'admin_principal'],
    ['admin_juri', 'Dr. Pascoal Manuel Machava (Administrador do Júri)', 'admin123', 'admin.juri@sernic.gov.mz', 'admin_juri'],
    ['juri', 'Dr. Alberto Chissano (Júri de Selecção)', 'admin123', 'juri@sernic.gov.mz', 'juri'],
    ['superadmin', 'Eng. Técnico de Sistemas - SERNIC', 'admin123', 'tecnico@sernic.gov.mz', 'super_admin'],
    ['gestor', 'Director Geral e Director Geral Adjunto (DG-DGA)', 'admin123', 'dg.dga@sernic.gov.mz', 'admin_principal']
  ];

  const userCountRows = await rawPg('SELECT COUNT(*)::int AS count FROM users');
  const isFreshUsers = (userCountRows?.[0]?.count || 0) === 0;

  if (isFreshUsers) {
    for (const [nuit, name, plainPass, email, role] of officialUsers) {
      await rawPg(
        `INSERT INTO users (nuit, name, password, email, role)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (nuit) DO NOTHING`,
        [nuit, name, bcrypt.hashSync(plainPass, 10), email, role]
      );
    }
  } else {
    // Garante que as contas institucionais existem sem sobrescrever senhas existentes
    const existingRows = await rawPg('SELECT nuit, name, email, role FROM users');
    const existingByNuit = new Map((existingRows || []).map((r) => [r.nuit, r]));
    for (const [nuit, name, plainPass, email, role] of officialUsers.slice(2)) {
      const current = existingByNuit.get(nuit);
      if (!current) {
        await rawPg(
          `INSERT INTO users (nuit, name, password, email, role)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (nuit) DO NOTHING`,
          [nuit, name, bcrypt.hashSync(plainPass, 10), email, role]
        );
      } else if (current.name !== name || current.email !== email || current.role !== role) {
        await rawPg(
          `UPDATE users SET name = $1, email = $2, role = $3 WHERE nuit = $4`,
          [name, email, role, nuit]
        );
      }
    }
  }

  // Seed de candidaturas oficiais de demonstração caso tabela esteja vazia
  const candCountRows = await rawPg('SELECT COUNT(*)::int AS count FROM candidaturas');
  if ((candCountRows?.[0]?.count || 0) === 0) {
    const candidatosBase20 = [
      ['SERNIC-2026-00001', '100234567', 'Armando Carlos Mondlane', 'armando.mondlane@gmail.com', '+258 84 123 4567', 'Investigação Criminal', 'Licenciatura em Direito e Ciências Criminais', '110100234567M', '2026-10-04 09:30:00'],
      ['SERNIC-2026-00002', '100345678', 'Maria Helena Nhantumbo', 'maria.nhantumbo@outlook.com', '+258 84 987 6543', 'Inteligência Digital e Cibercrime', 'Licenciatura em Engenharia Informática e Telecomunicações', '100200345678A', '2026-10-05 14:15:00'],
      ['SERNIC-2026-00003', '100876543', 'Eusébio João Sitoe', 'eusebio.sitoe@gmail.com', '+258 82 456 7890', 'Investigação Criminal', 'Licenciatura em Direito e Legislação Penal', '120300456789B', '2026-10-06 11:00:00'],
      ['SERNIC-2026-00004', '100456789', 'Fátima Zaida Abdala', 'fatima.abdala@hotmail.com', '+258 86 345 6789', 'Criminalística e Ciências Forenses', 'Licenciatura em Química Forense e Balística', '030400567890C', '2026-10-07 08:45:00'],
      ['SERNIC-2026-00005', '100987654', 'Rogério Américo Chissano', 'rogerio.chissano@gmail.com', '+258 87 234 5678', 'Investigação Criminal', 'Licenciatura em Ciências Policiais e Investigação Criminal', '110500678901D', '2026-10-08 10:10:00'],
      ['SERNIC-2026-00006', '100567890', 'Cecília Marta Manjate', 'cecilia.manjate@gmail.com', '+258 84 876 5432', 'Medicina Legal e Toxicologia Forense', 'Licenciatura em Biologia e Bioquímica Clínica', '100600789012E', '2026-10-09 13:20:00'],
      ['SERNIC-2026-00007', '100678901', 'Celso Salvador Tembe', 'celso.tembe@outlook.com', '+258 82 765 4321', 'Investigação Criminal', 'Licenciatura em Direito Público e Processual', '110700890123F', '2026-10-10 09:15:00'],
      ['SERNIC-2026-00008', '100789012', 'Amina Zainabo Mussa', 'amina.mussa@gmail.com', '+258 84 654 3210', 'Inteligência Digital e Cibercrime', 'Licenciatura em Tecnologias de Informação e Criptografia', '040800901234G', '2026-10-11 15:40:00'],
      ['SERNIC-2026-00009', '100890123', 'Nelson Paulo Macamo', 'nelson.macamo@yahoo.com', '+258 86 543 2109', 'Criminalística e Ciências Forenses', 'Licenciatura em Física Aplicada e Peritagem Balística', '110900012345H', '2026-10-12 11:25:00'],
      ['SERNIC-2026-00010', '100901234', 'Dulce Esperança Langa', 'dulce.langa@gmail.com', '+258 87 432 1098', 'Investigação Criminal', 'Licenciatura em Criminologia e Segurança Pública', '101000123456I', '2026-10-13 10:00:00'],
      ['SERNIC-2026-00011', '100012345', 'Dr. Inácio Bernardo Cossa', 'inacio.cossa@med.uem.mz', '+258 84 321 0987', 'Medicina Legal e Toxicologia Forense', 'Licenciatura em Medicina Geral e Patologia Forense', '111100234567J', '2026-10-14 08:30:00'],
      ['SERNIC-2026-00012', '100123456', 'Sónia Patrícia Mabunda', 'sonia.mabunda@gmail.com', '+258 82 210 9876', 'Investigação Criminal', 'Licenciatura em Direito Forense e Direitos Fundamentais', '101200345678K', '2026-10-15 12:00:00'],
      ['SERNIC-2026-00013', '100234560', 'Alberto Zacarias Guambe', 'alberto.guambe@gmail.com', '+258 84 109 8765', 'Investigação Criminal', 'Licenciatura em Sociologia e Investigação Criminal', '111300456789L', '2026-10-16 14:50:00'],
      ['SERNIC-2026-00014', '100345670', 'Vanessa Beatriz Chauque', 'vanessa.chauque@isctem.ac.mz', '+258 86 098 7654', 'Inteligência Digital e Cibercrime', 'Licenciatura em Segurança Informática e Computação Forense', '101400567890M', '2026-10-17 09:40:00'],
      ['SERNIC-2026-00015', '100456780', 'Tomás Gabriel Muthemba', 'tomas.muthemba@gmail.com', '+258 87 987 6540', 'Investigação Criminal', 'Licenciatura em Administração Pública e Criminologia', '111500678901N', '2026-10-18 11:10:00'],
      ['SERNIC-2026-00016', '100567891', 'Tânia Celeste Macuácua', 'tania.macuacua@gmail.com', '+258 84 876 5430', 'Medicina Legal e Toxicologia Forense', 'Licenciatura em Análises Clínicas e Toxicologia Forense', '101600789012O', '2026-10-19 13:30:00'],
      ['SERNIC-2026-00017', '100678902', 'Hipólito Manuel Mabote', 'hipolito.mabote@outlook.com', '+258 82 765 4320', 'Criminalística e Ciências Forenses', 'Licenciatura em Ciências Forenses e Identificação Dactiloscópica', '111700890123P', '2026-10-20 10:45:00'],
      ['SERNIC-2026-00018', '100789013', 'Elsa Carina Chirindza', 'elsa.chirindza@gmail.com', '+258 84 654 3219', 'Investigação Criminal', 'Licenciatura em Direito Processual Penal', '101800901234Q', '2026-10-21 09:00:00'],
      ['SERNIC-2026-00019', '100890124', 'Jaime Osvaldo Bila', 'jaime.bila@ucm.ac.mz', '+258 86 543 2108', 'Investigação Criminal', 'Licenciatura em Direito e Investigação Forense', '111900012345R', '2026-10-22 14:10:00'],
      ['SERNIC-2026-00020', '100901235', 'Leila Zainab Daúde', 'leila.daude@unilurio.ac.mz', '+258 87 432 1097', 'Inteligência Digital e Cibercrime', 'Licenciatura em Engenharia Informática e Defesa de Redes', '032000123456S', '2026-10-23 11:35:00']
    ];
    for (const row of candidatosBase20) {
      await rawPg(
        `INSERT INTO candidaturas (codigo_candidatura, nuit, nome_completo, email, telefone, carreira, nivel_academico, bi_numero, status, data_submissao)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Em Análise Documental', $9::timestamp)
         ON CONFLICT (codigo_candidatura) DO NOTHING`,
        row
      );
    }
  }

  // Seed de vagas
  const vagasCountRows = await rawPg('SELECT COUNT(*)::int AS count FROM vagas');
  if ((vagasCountRows?.[0]?.count || 0) === 0) {
    const vagasSeed = [
      ['VAG-2026-01', 'Aviso n.º 01/SERNIC-DG/DRH/2026', 'Investigador Criminal de 2ª Classe', 'Investigação Criminal e Instrução Processual', 'Carreira de Regime Especial - SERNIC', 120, 'Nacional (Delegações Provinciais do SERNIC)', '2026-10-01', '2026-11-30', 'Aberto', 'Tabela Salarial Única (TSU) + Subsídio de Risco e Investigação'],
      ['VAG-2026-02', 'Aviso n.º 02/SERNIC-DG/DRH/2026', 'Perito Forense Balístico e Dactiloscópico', 'Laboratório Central de Criminalística (Polícia Científica)', 'Carreira Técnica Superior de Investigação', 35, 'Maputo, Beira e Nampula', '2026-10-05', '2026-12-15', 'Aberto', 'TSU compatível com Carreira Especial Forense'],
      ['VAG-2026-03', 'Aviso n.º 03/SERNIC-DG/DRH/2026', 'Especialista em Cibersegurança e Crimes Cibernéticos', 'Divisão de Investigação de Cibercrimes e Inteligência Digital', 'Carreira Técnica Superior Especializada', 45, 'Direcção Geral - Maputo', '2026-10-10', '2026-12-10', 'Aberto', 'TSU + Bónus Especial de Peritagem Digital'],
      ['VAG-2026-04', 'Aviso n.º 04/SERNIC-DG/DRH/2026', 'Técnico Superior de Medicina Legal e Toxicologia Forense', 'Departamento de Tanatologia e Toxicologia', 'Carreira Especial da Saúde Forense', 20, 'Maputo, Matola, Beira, Nampula e Tete', '2026-10-15', '2026-11-20', 'Aberto', 'TSU Especial Saúde / Investigação Forense'],
      ['VAG-2025-08', 'Aviso n.º 08/SERNIC-DG/DRH/2025', 'Agente Técnico de Apoio Operacional e Vigilância', 'Corpo Técnico Operativo', 'Carreira de Apoio Policial', 80, 'Nacional', '2025-11-01', '2025-12-31', 'Encerrado', 'TSU Padrão Nível Médio']
    ];
    for (const v of vagasSeed) {
      await rawPg(
        `INSERT INTO vagas (id, codigo_edital, titulo, carreira, regime, vagas, local, data_abertura, data_limite, status, remuneracao)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (id) DO NOTHING`,
        v
      );
    }
  }

  // Seed de listas publicadas
  const listasCountRows = await rawPg('SELECT COUNT(*)::int AS count FROM listas_publicadas');
  if ((listasCountRows?.[0]?.count || 0) === 0) {
    const listasSeed = [
      ['LST-01', 'Aviso n.º 01/SERNIC-DG/DRH/2026', 'Investigador Criminal de 2ª Classe', 'Admitidos', 'Lista Definitiva de Candidatos Admitidos às Provas Escritas de Conhecimentos', '2026-10-18', 342, 'SERNIC_Admitidos_Investigador_Criminal_2026.pdf', '2.4 MB', 'Os candidatos admitidos devem comparecer munidos de Bilhete de Identidade original e esferográfica azul ou preta.'],
      ['LST-02', 'Aviso n.º 01/SERNIC-DG/DRH/2026', 'Investigador Criminal de 2ª Classe', 'Convocados', 'Convocatória para Provas Físicas e Inspecção Médica (Lote 1 - Maputo e Matola)', '2026-10-20', 150, 'SERNIC_Convocados_Provas_Fisicas_Lote1.pdf', '1.8 MB', 'Local: Campo Desportivo da ACIPOL, Michafutene, às 06:30 horas da manhã.'],
      ['LST-03', 'Aviso n.º 02/SERNIC-DG/DRH/2026', 'Perito Forense Balístico e Dactiloscópico', 'Admitidos', 'Lista de Candidatos Qualificados para a Prova Teórico-Prática de Criminalística', '2026-10-14', 85, 'SERNIC_Qualificados_Perito_Balistico.pdf', '1.2 MB', 'Prova prática a realizar no Laboratório Central de Criminalística, Av. Vladimir Lenine.'],
      ['LST-04', 'Aviso Geral n.º 01/SERNIC/2026', 'Todas as Carreiras', 'Excluídos', 'Relação de Candidaturas Não Admitidas com Respetivos Fundamentos Legais', '2026-10-12', 48, 'SERNIC_Candidatos_Nao_Admitidos_Fundamentos.pdf', '1.5 MB', 'Período de reclamação de 5 dias úteis a contar da data de publicação do presente edital.']
    ];
    for (const l of listasSeed) {
      await rawPg(
        `INSERT INTO listas_publicadas (id, edital, vaga_titulo, tipo, titulo_lista, data_publicacao, total_candidatos, arquivo_nome, arquivo_tamanho, observacoes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (id) DO NOTHING`,
        l
      );
    }
  }
}

export async function ensureDbReady() {
  if (!readyPromise) {
    readyPromise = (isPostgres() ? initPostgres() : getSqlite()).catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  await readyPromise;
}
