import { dbAll, dbGet, dbRun } from './db-adapter.js';

const MAX_PROCESSO_BYTES = 200 * 1024;
const CODIGO_REGEX = /^[A-Z0-9-]{6,40}$/;
const DOC_EXT_REGEX = /\.(pdf|jpe?g|png)$/i;
const CINCO_DIAS_MS = 5 * 24 * 60 * 60 * 1000;

const texto = (v, max = 200) => (typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max) : '');

// Campos que só o júri pode definir; removidos quando o processo vem do candidato
const CAMPOS_DO_JURI = [
  'deliberacaoJuri',
  'admitidoPor',
  'notas',
  'notaFinal',
  'notaExameEscrito',
  'classificacao',
  'homologado',
  'homologadoPrincipal',
  'publicadoAoCandidato',
  'trancadoDefinitivo',
  'homologacaoFinalAdminJuri',
  'parecerJuriPendente',
  'juriHomologadoEm'
];

export function validarProcesso(processo) {
  if (!processo || typeof processo !== 'object' || Array.isArray(processo)) {
    return 'Processo de candidatura inválido.';
  }
  const codigo = texto(processo.codigoCandidatura, 40).toUpperCase();
  if (!CODIGO_REGEX.test(codigo)) return 'Código de candidatura inválido.';
  if (!texto(processo.nomeCompleto)) return 'O processo não tem o nome do candidato.';
  if (!texto(processo.nuit, 20)) return 'O processo não tem o NUIT do candidato.';
  if (Array.isArray(processo.documentos)) {
    if (processo.documentos.length > 20) return 'Número de documentos excede o limite permitido.';
    for (const doc of processo.documentos) {
      if (!doc || typeof doc !== 'object') return 'Metadados de documento inválidos.';
      if (doc.ficheiro && typeof doc.ficheiro === 'string') {
        const cleanName = texto(doc.ficheiro, 140);
        if (cleanName.includes('..') || cleanName.includes('/') || cleanName.includes('\\')) {
          return 'Nome de ficheiro inválido.';
        }
        if (!DOC_EXT_REGEX.test(cleanName)) {
          return 'Formato de documento inválido: apenas PDF, JPG ou PNG.';
        }
      }
    }
  }
  if (Buffer.byteLength(JSON.stringify(processo), 'utf8') > MAX_PROCESSO_BYTES) {
    return 'O processo excede o tamanho máximo permitido.';
  }
  return null;
}

export function limparProcessoDoCandidato(processo, estadoInicial) {
  const limpo = { ...processo };
  for (const campo of CAMPOS_DO_JURI) delete limpo[campo];
  limpo.status = estadoInicial;
  limpo.faseAtual = 1;
  return limpo;
}

/**
 * Aplica controlo estrito de RBAC, janela de 5 dias, notas eliminatórias e trancamento definitivo no servidor.
 * Devolve { erro, statusHttp, processo } ou { erro: null, processo }.
 */
export function aplicarRegrasDeNegocio(processoNovo, processoAnterior, userSession) {
  const role = userSession?.role || '';
  const isJuri = role === 'juri' || role === 'usuario';
  const isAdminJuri = role === 'admin_juri';
  const isPrincipal = role === 'admin_principal' || role === 'admin' || role === 'gestor';
  const isSuperAdmin = role === 'super_admin';

  // 1. Resultados trancados em definitivo pelo Administrador do Júri não podem ser adulterados
  const estaTrancado = Boolean(
    processoAnterior?.trancadoDefinitivo ||
    processoAnterior?.homologacaoFinalAdminJuri?.concluida
  );
  if (estaTrancado) {
    return {
      erro: 'Resultados homologados e trancados em definitivo pelo Administrador do Júri. Alterações bloqueadas.',
      statusHttp: 403
    };
  }

  // 2. Validação da janela de 5 dias para membros do Júri (Usuário)
  if (isJuri && processoAnterior) {
    const foiDeliberadoAntes = Boolean(
      processoAnterior.juriHomologadoEm ||
      (processoAnterior.status && !['Em Análise Documental', 'Submetida', 'Em análise'].includes(processoAnterior.status))
    );
    if (foiDeliberadoAntes) {
      const refData = processoAnterior.juriHomologadoEm || processoAnterior.deliberacaoJuri?.dataDeliberacao || processoAnterior.dataSubmissao;
      const inicioMs = new Date(refData).getTime();
      if (!Number.isNaN(inicioMs) && Date.now() - inicioMs > CINCO_DIAS_MS) {
        return {
          erro: 'O prazo regulamentar de 5 dias para retificação pelo Júri expirou. O processo aguarda Homologação Final.',
          statusHttp: 403
        };
      }
    }
  }

  // 3. Regras eliminatórias de classificação (< 10 valores)
  const novoStatus = texto(processoNovo.status, 80);
  const notaEntrevistaRaw = processoNovo.notaFinal ?? processoNovo.deliberacaoJuri?.notaFinal;
  if (notaEntrevistaRaw !== undefined && notaEntrevistaRaw !== null && notaEntrevistaRaw !== '') {
    const notaF = parseFloat(notaEntrevistaRaw);
    if (!Number.isNaN(notaF) && notaF < 10.0 && (novoStatus === 'Admitido' || novoStatus === 'Admitida' || novoStatus.includes('Suplente'))) {
      return {
        erro: 'Regra eliminatória: candidatos com nota inferior a 10.0 valores não podem ser admitidos nem suplentes.',
        statusHttp: 400
      };
    }
  }

  const notaEscritaRaw = processoNovo.notaExameEscrito ?? processoNovo.deliberacaoJuri?.notaExameEscrito;
  if (notaEscritaRaw !== undefined && notaEscritaRaw !== null && notaEscritaRaw !== '') {
    const notaE = parseFloat(notaEscritaRaw);
    if (!Number.isNaN(notaE) && notaE < 10.0 && novoStatus.includes('Aprovad') && novoStatus.includes('Teste Escrito')) {
      return {
        erro: 'Regra eliminatória: nota inferior a 10.0 valores reprova no teste escrito.',
        statusHttp: 400
      };
    }
  }

  const seguro = { ...processoNovo };
  const agoraISO = new Date().toISOString();

  // 4. Impedir escalada de privilégios pelo perfil Júri (Usuário)
  if (isJuri) {
    const tentaEscalar =
      (!processoAnterior?.homologadoPrincipal && Boolean(processoNovo.homologadoPrincipal)) ||
      (!processoAnterior?.publicadoAoCandidato && Boolean(processoNovo.publicadoAoCandidato)) ||
      Boolean(processoNovo.trancadoDefinitivo) ||
      Boolean(processoNovo.homologacaoFinalAdminJuri?.concluida);

    if (tentaEscalar) {
      return {
        erro: 'Escalada de privilégios bloqueada: apenas o Director Geral ou Administrador do Júri podem homologar, publicar ou trancar em definitivo.',
        statusHttp: 403
      };
    }

    seguro.homologadoPrincipal = Boolean(processoAnterior?.homologadoPrincipal);
    seguro.publicadoAoCandidato = Boolean(processoAnterior?.publicadoAoCandidato);
    seguro.trancadoDefinitivo = false;
    seguro.homologacaoFinalAdminJuri = processoAnterior?.homologacaoFinalAdminJuri || null;
    // Preserva a data inicial de contagem dos 5 dias para não permitir renovação artificial do prazo
    seguro.juriHomologadoEm = processoAnterior?.juriHomologadoEm || agoraISO;
    if (seguro.deliberacaoJuri && typeof seguro.deliberacaoJuri === 'object') {
      seguro.deliberacaoJuri = {
        ...seguro.deliberacaoJuri,
        operador: userSession.name,
        homologadoPorPrincipal: false
      };
    }
  } else if (isAdminJuri || isPrincipal || isSuperAdmin) {
    if (seguro.trancadoDefinitivo || seguro.homologacaoFinalAdminJuri?.concluida) {
      if (!isAdminJuri && !isPrincipal && !isSuperAdmin) {
        return { erro: 'Sem permissão para conceder Homologação Final.', statusHttp: 403 };
      }
      seguro.trancadoDefinitivo = true;
      seguro.homologacaoFinalAdminJuri = {
        ...(seguro.homologacaoFinalAdminJuri || {}),
        concluida: true,
        operador: userSession.name,
        data: seguro.homologacaoFinalAdminJuri?.data || agoraISO
      };
    }
    if (seguro.deliberacaoJuri && typeof seguro.deliberacaoJuri === 'object') {
      seguro.deliberacaoJuri = {
        ...seguro.deliberacaoJuri,
        operador: userSession.name
      };
    }
  }

  return { erro: null, processo: seguro };
}

/**
 * Remove dados pessoais sensíveis na consulta pública anónima (protecção de privacidade e anti-enumeração).
 */
export function limparParaConsultaPublica(processo) {
  if (!processo) return null;
  return {
    codigoCandidatura: processo.codigoCandidatura,
    nomeCompleto: processo.nomeCompleto,
    genero: processo.genero,
    vagaTitulo: processo.vagaTitulo || processo.carreira,
    carreira: processo.carreira || processo.vagaTitulo,
    provincia: processo.provincia,
    status: processo.status,
    faseAtual: processo.faseAtual || 1,
    haveraExameEscrito: processo.haveraExameEscrito,
    dataExameEscrito: processo.dataExameEscrito,
    localExameEscrito: processo.localExameEscrito,
    salaExameEscrito: processo.salaExameEscrito,
    dataSubmissao: processo.dataSubmissao,
    homologadoPrincipal: processo.homologadoPrincipal,
    publicadoAoCandidato: processo.publicadoAoCandidato,
    parecerJuriPendente: Boolean(processo.parecerJuriPendente),
    detalhesFase: processo.detalhesFase,
    deliberacaoJuri: processo.deliberacaoJuri
      ? {
          decisao: processo.deliberacaoJuri.decisao,
          notaExameEscrito: processo.deliberacaoJuri.notaExameEscrito,
          notaFinal: processo.deliberacaoJuri.notaFinal,
          motivoExclusao: processo.deliberacaoJuri.motivoExclusao,
          parecer: processo.deliberacaoJuri.parecer
        }
      : null,
    historico: Array.isArray(processo.historico) ? processo.historico : []
  };
}

function colunasDoProcesso(p) {
  return {
    codigo: texto(p.codigoCandidatura, 40).toUpperCase(),
    nuit: texto(p.nuit, 20),
    nome: texto(p.nomeCompleto, 150),
    email: texto(p.email, 120),
    telefone: texto(p.telefone, 30),
    carreira: texto(p.vagaTitulo || p.carreira, 150),
    nivel: texto(p.habilitacoes?.grau || p.nivelAcademico, 80) || 'Não indicado',
    bi: texto(p.biNumero || p.bi, 20).toUpperCase(),
    status: texto(p.status, 80) || 'Em Análise Documental'
  };
}

function linhaParaProcesso(row) {
  if (row.dados_json) {
    try {
      const p = JSON.parse(row.dados_json);
      return { ...p, codigoCandidatura: row.codigo_candidatura, status: row.status };
    } catch {
      // JSON corrompido: usa as colunas
    }
  }
  return {
    codigoCandidatura: row.codigo_candidatura,
    nomeCompleto: row.nome_completo,
    nuit: row.nuit,
    biNumero: row.bi_numero,
    email: row.email,
    telefone: row.telefone,
    vagaTitulo: row.carreira,
    carreira: row.carreira,
    habilitacoes: { grau: row.nivel_academico },
    status: row.status,
    faseAtual: 1,
    dataSubmissao: row.data_submissao instanceof Date
      ? row.data_submissao.toISOString()
      : (row.data_submissao ? `${String(row.data_submissao).replace(' ', 'T')}Z` : null),
    origem: 'servidor'
  };
}

export async function listarProcessos() {
  const rows = await dbAll('SELECT * FROM candidaturas ORDER BY data_submissao DESC');
  return rows.map(linhaParaProcesso);
}

export async function obterProcesso(codigo) {
  const row = await dbGet('SELECT * FROM candidaturas WHERE codigo_candidatura = ?', [codigo]);
  return row ? linhaParaProcesso(row) : null;
}

/** Cria ou actualiza o processo; devolve { criado, estadoAnterior, estadoNovo }. */
export async function gravarProcesso(processo) {
  const c = colunasDoProcesso(processo);
  const json = JSON.stringify({ ...processo, codigoCandidatura: c.codigo });
  const existente = await dbGet('SELECT status FROM candidaturas WHERE codigo_candidatura = ?', [c.codigo]);

  if (existente) {
    await dbRun(`
      UPDATE candidaturas
      SET nuit = ?, nome_completo = ?, email = ?, telefone = ?, carreira = ?, nivel_academico = ?,
          bi_numero = ?, status = ?, dados_json = ?, atualizado_em = CURRENT_TIMESTAMP
      WHERE codigo_candidatura = ?
    `, [c.nuit, c.nome, c.email, c.telefone, c.carreira, c.nivel, c.bi, c.status, json, c.codigo]);
    return { criado: false, estadoAnterior: existente.status, estadoNovo: c.status };
  }

  await dbRun(`
    INSERT INTO candidaturas (codigo_candidatura, nuit, nome_completo, email, telefone, carreira,
      nivel_academico, bi_numero, status, dados_json, atualizado_em)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `, [c.codigo, c.nuit, c.nome, c.email, c.telefone, c.carreira, c.nivel, c.bi, c.status, json]);
  return { criado: true, estadoAnterior: null, estadoNovo: c.status };
}

export async function eliminarProcesso(codigo) {
  const row = await dbGet('SELECT nome_completo, status FROM candidaturas WHERE codigo_candidatura = ?', [codigo]);
  if (!row) return null;
  await dbRun('DELETE FROM candidaturas WHERE codigo_candidatura = ?', [codigo]);
  return row;
}

/** Mantém o JSON coerente quando o estado é alterado pela coluna (painel de Controlo). */
export async function sincronizarEstadoNoJson(id, estado) {
  const row = await dbGet('SELECT dados_json FROM candidaturas WHERE id = ?', [id]);
  if (!row?.dados_json) return;
  try {
    const p = JSON.parse(row.dados_json);
    p.status = estado;
    await dbRun('UPDATE candidaturas SET dados_json = ?, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?', [JSON.stringify(p), id]);
  } catch {
    // ignora JSON inválido
  }
}
