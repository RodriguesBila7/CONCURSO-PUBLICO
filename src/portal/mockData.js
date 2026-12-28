/**
 * SERNIC - Plataforma de Candidaturas ao Concurso Público
 * Mock Data & API Helpers
 * 
 * 📌 CONEXÃO COM A BASE DE DADOS (SQLite):
 * O frontend tenta primeiro comunicar com a API backend (Node.js/Express + SQLite em /api/...).
 * Caso o servidor backend não esteja a correr, o sistema utiliza automaticamente estes dados mock
 * como salvaguarda (fallback), garantindo que a aplicação funciona perfeitamente em qualquer ambiente.
 * 
 * Endpoints no Backend (server/index.js):
 * - GET    /api/vagas                -> Tabela 'vagas' no SQLite
 * - GET    /api/vagas/:id            -> Detalhes de uma vaga específica
 * - GET    /api/candidaturas/consulta -> Pesquisa por codigo e bi_numero
 * - GET    /api/listas-publicadas    -> Tabela 'listas_publicadas' no SQLite
 * - POST   /api/candidaturas/submeter -> Inserção na tabela 'candidaturas'
 * - POST   /api/auth/candidato/login -> Autenticação contra tabela 'users'
 * - POST   /api/auth/candidato/registro -> Criação de utilizador na tabela 'users'
 */

// Vagas e Concursos Oficiais Abertos (SERNIC)
export const INITIAL_VAGAS = [
  {
    id: 'VAG-2026-01',
    codigoEdital: 'Aviso n.º 01/SERNIC-DG/DRH/2026',
    titulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal e Instrução Processual',
    regime: 'Carreira de Regime Especial - SERNIC',
    vagas: 120,
    local: 'Nacional (Delegações Provinciais do SERNIC)',
    dataAbertura: '2026-10-01',
    dataLimite: '2026-11-30',
    status: 'Aberto', // 'Aberto' | 'Encerrado'
    remuneracao: 'Tabela Salarial Única (TSU) + Subsídio de Risco e Investigação',
    requisitosGerais: [
      'Nacionalidade Moçambicana originária;',
      'Idade compreendida entre os 21 e os 35 anos à data de encerramento das candidaturas;',
      'Não ter sido condenado por crime doloso ou sujeito a pena de prisão maior;',
      'Situação militar regularizada;',
      'Idoneidade cívica e moral comprovada por atestado e registo criminal limpo.',
    ],
    requisitosEspecificos: [
      'Licenciatura em Direito, Ciências Policiais, Criminologia, Psicologia Forense ou áreas afins;',
      'Aptidão física e robustez mental atestada por junta médica oficial;',
      'Altura mínima de 1.65m para homens e 1.60m para mulheres;',
      'Disponibilidade para trabalhar em regime de escala e colocação em qualquer província do país.',
    ],
    fasesConcurso: [
      { fase: 1, nome: 'Triagem Documental e Homologação de Candidaturas' },
      { fase: 2, nome: 'Prova Escrita de Conhecimentos Gerais e Específicos' },
      { fase: 3, nome: 'Testes Psicotécnicos e de Personalidade' },
      { fase: 4, nome: 'Inspecção Médica e Provas de Aptidão Física' },
      { fase: 5, nome: 'Inquérito de Investigação Social e Verificação de Antecedentes' },
      { fase: 6, nome: 'Curso de Formação Básica na ACIPOL' }
    ]
  },
  {
    id: 'VAG-2026-02',
    codigoEdital: 'Aviso n.º 02/SERNIC-DG/DRH/2026',
    titulo: 'Perito Forense Balístico e Dactiloscópico',
    carreira: 'Laboratório Central de Criminalística (Polícia Científica)',
    regime: 'Carreira Técnica Superior de Investigação',
    vagas: 35,
    local: 'Maputo (Laboratório Central) e Beira / Nampula (Laboratórios Regionais)',
    dataAbertura: '2026-10-05',
    dataLimite: '2026-12-15',
    status: 'Aberto',
    remuneracao: 'TSU compatível com Carreira Especial Forense',
    requisitosGerais: [
      'Nacionalidade Moçambicana;',
      'Idade máxima de 38 anos;',
      'Sanidade física e mental;',
      'Ausência de antecedentes disciplinares ou criminais.'
    ],
    requisitosEspecificos: [
      'Licenciatura em Física, Química, Engenharia Mecânica, Biologia Forense ou Bioquímica;',
      'Conhecimento prático no manuseamento de microscopia comparativa e reagentes químicos;',
      'Capacidade de elaboração de relatórios e laudos periciais criminais.'
    ],
    fasesConcurso: [
      { fase: 1, nome: 'Validação Curricular' },
      { fase: 2, nome: 'Prova Teórico-Prática de Criminalística' },
      { fase: 3, nome: 'Exames Médicos e Psicotécnicos' },
      { fase: 4, nome: 'Entrevista Técnica de Especialidade' }
    ]
  },
  {
    id: 'VAG-2026-03',
    codigoEdital: 'Aviso n.º 03/SERNIC-DG/DRH/2026',
    titulo: 'Especialista em Cibersegurança e Crimes Cibernéticos',
    carreira: 'Divisão de Investigação de Cibercrimes e Inteligência Digital',
    regime: 'Carreira Técnica Superior Especializada',
    vagas: 45,
    local: 'Direcção Geral - Maputo',
    dataAbertura: '2026-10-10',
    dataLimite: '2026-12-10',
    status: 'Aberto',
    remuneracao: 'TSU + Bónus Especial de Peritagem Digital',
    requisitosGerais: [
      'Nacionalidade Moçambicana;',
      'Idade entre 21 e 40 anos;',
      'Compromisso deontológico com sigilo profissional e protecção de dados.'
    ],
    requisitosEspecificos: [
      'Licenciatura em Engenharia Informática, Ciência da Computação, Segurança de Redes ou Telecomunicações;',
      'Experiência em computação forense (EnCase, Autopsy, Wireshark, extração de dados móveis FTK/Cellebrite);',
      'Certificações na área de cibersegurança (CEH, CompTIA Security+, CHFI) são factor de preferência.'
    ],
    fasesConcurso: [
      { fase: 1, nome: 'Avaliação Documental' },
      { fase: 2, nome: 'Prova Prática em Ambiente de Laboratório Digital' },
      { fase: 3, nome: 'Avaliação Psicológica' },
      { fase: 4, nome: 'Investigação de Segurança e Credenciação' }
    ]
  },
  {
    id: 'VAG-2026-04',
    codigoEdital: 'Aviso n.º 04/SERNIC-DG/DRH/2026',
    titulo: 'Técnico Superior de Medicina Legal e Toxicologia Forense',
    carreira: 'Departamento de Tanatologia e Toxicologia',
    regime: 'Carreira Especial da Saúde Forense',
    vagas: 20,
    local: 'Maputo, Matola, Beira, Nampula e Tete',
    dataAbertura: '2026-10-15',
    dataLimite: '2026-11-20',
    status: 'Aberto',
    remuneracao: 'TSU Especial Saúde / Investigação Forense',
    requisitosGerais: [
      'Nacionalidade Moçambicana;',
      'Registo activo na Ordem dos Médicos ou Conselho Profissional;',
      'Sem registo criminal.'
    ],
    requisitosEspecificos: [
      'Licenciatura em Medicina Geral (com apetência para Medicina Legal) ou Farmácia/Toxicologia;',
      'Disponibilidade para deslocações urgentes em locais de crime e autópsias medico-legais.'
    ],
    fasesConcurso: [
      { fase: 1, nome: 'Análise Curricular' },
      { fase: 2, nome: 'Prova de Conhecimentos Médico-Legais' },
      { fase: 3, nome: 'Entrevista Profissional' }
    ]
  },
  {
    id: 'VAG-2025-08',
    codigoEdital: 'Aviso n.º 08/SERNIC-DG/DRH/2025',
    titulo: 'Agente Técnico de Apoio Operacional e Vigilância',
    carreira: 'Corpo Técnico Operativo',
    regime: 'Carreira de Apoio Policial',
    vagas: 80,
    local: 'Nacional',
    dataAbertura: '2025-11-01',
    dataLimite: '2025-12-31',
    status: 'Encerrado',
    remuneracao: 'TSU Padrão Nível Médio',
    requisitosGerais: [
      'Nacionalidade Moçambicana;',
      '12ª Classe Concluída do SNE;',
      'Idade entre 18 e 30 anos.'
    ],
    requisitosEspecificos: [
      'Robustez física atestada por provas de aptidão física;',
      'Carta de condução válida constitui vantagem.'
    ],
    fasesConcurso: [
      { fase: 1, nome: 'Processo Concluído - Listas Finais Publicadas' }
    ]
  }
];

// Listas Públicas Publicadas (Apurados, Admitidos, Excluídos)
export const INITIAL_LISTAS_PUBLICADAS = [
  {
    id: 'LST-01',
    edital: 'Aviso n.º 01/SERNIC-DG/DRH/2026',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    tipo: 'Admitidos',
    tituloLista: 'Lista Definitiva de Candidatos Admitidos às Provas Escritas de Conhecimentos',
    dataPublicacao: '2026-10-18',
    totalCandidatos: 342,
    arquivoNome: 'SERNIC_Admitidos_Investigador_Criminal_2026.pdf',
    arquivoTamanho: '2.4 MB',
    observacoes: 'Os candidatos admitidos devem comparecer munidos de Bilhete de Identidade original e esferográfica azul ou preta.'
  },
  {
    id: 'LST-02',
    edital: 'Aviso n.º 01/SERNIC-DG/DRH/2026',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    tipo: 'Convocados',
    tituloLista: 'Convocatória para Provas Físicas e Inspecção Médica (Lote 1 - Maputo e Matola)',
    dataPublicacao: '2026-10-20',
    totalCandidatos: 150,
    arquivoNome: 'SERNIC_Convocados_Provas_Fisicas_Lote1.pdf',
    arquivoTamanho: '1.8 MB',
    observacoes: 'Local: Campo Desportivo da ACIPOL, Michafutene, às 06:30 horas da manhã.'
  },
  {
    id: 'LST-03',
    edital: 'Aviso n.º 02/SERNIC-DG/DRH/2026',
    vagaTitulo: 'Perito Forense Balístico e Dactiloscópico',
    tipo: 'Admitidos',
    tituloLista: 'Lista de Candidatos Qualificados para a Prova Teórico-Prática de Criminalística',
    dataPublicacao: '2026-10-14',
    totalCandidatos: 85,
    arquivoNome: 'SERNIC_Qualificados_Perito_Balistico.pdf',
    arquivoTamanho: '1.2 MB',
    observacoes: 'Prova prática a realizar no Laboratório Central de Criminalística, Av. Vladimir Lenine.'
  },
  {
    id: 'LST-04',
    edital: 'Aviso Geral n.º 01/SERNIC/2026',
    vagaTitulo: 'Todas as Carreiras',
    tipo: 'Excluídos',
    tituloLista: 'Relação de Candidaturas Não Admitidas com Respetivos Fundamentos Legais',
    dataPublicacao: '2026-10-12',
    totalCandidatos: 48,
    arquivoNome: 'SERNIC_Candidatos_Nao_Admitidos_Fundamentos.pdf',
    arquivoTamanho: '1.5 MB',
    observacoes: 'Período de reclamação de 5 dias úteis a contar da data de publicação do presente edital.'
  }
];

// Fotografias Oficiais Tipo Passe com Análise de Rosto e Iluminação (SERNIC VisionAI)
export const CANDIDATO_PHOTOS_MALE = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80'
];

export const CANDIDATO_PHOTOS_FEMALE = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80'
];

export function getCandidatePhotoUrl(genero, idx = 0) {
  if (genero === 'Feminino') {
    return CANDIDATO_PHOTOS_FEMALE[idx % CANDIDATO_PHOTOS_FEMALE.length];
  }
  return CANDIDATO_PHOTOS_MALE[idx % CANDIDATO_PHOTOS_MALE.length];
}

export function getDefaultValidacaoFacial(status = 'Em análise') {
  const isExcluido = status === 'Excluído' || status === 'Excluída';
  return {
    status: isExcluido ? 'Requer Revisão' : 'Aprovada',
    scoreBiometrico: isExcluido ? 82 : 98,
    rostoEnquadrado: true,
    iluminacao: isExcluido ? 'Regular (Luz lateral)' : 'Excelente (Luz Difusa Equilibrada)',
    iluminacaoScore: isExcluido ? 84 : 97,
    fundoNeutro: true,
    olhosAbertos: true,
    expressaoNeutra: true,
    resolucaoHd: true,
    dataVerificacao: '2026-10-15T09:30:00Z',
    motorIa: 'SERNIC VisionAI v3.4 (Biometria Facial)'
  };
}

export function detectCandidateGender(candidato) {
  if (!candidato) return 'Masculino';
  
  // 1. Verificação direta pelo campo genero
  if (typeof candidato.genero === 'string') {
    const g = candidato.genero.trim().toLowerCase();
    if (g === 'feminino' || g === 'f' || g === 'mulher') return 'Feminino';
    if (g === 'masculino' || g === 'm' || g === 'homem') return 'Masculino';
  }

  // 2. Inteligência por correspondência de foto no catálogo
  if (candidato.fotoUrl) {
    if (CANDIDATO_PHOTOS_FEMALE.includes(candidato.fotoUrl)) return 'Feminino';
    if (CANDIDATO_PHOTOS_MALE.includes(candidato.fotoUrl)) return 'Masculino';
  }

  // 3. Inteligência onomástica (nomes próprios femininos)
  if (candidato.nomeCompleto) {
    const primeiro = candidato.nomeCompleto.trim().split(' ')[0].toLowerCase();
    const nomesFemininos = [
      'maria', 'helena', 'fatima', 'fátima', 'cecilia', 'cecília', 'graca', 'graça', 
      'amelia', 'amélia', 'ana', 'julia', 'júlia', 'isabel', 'lucia', 'lúcia', 
      'teresa', 'terezinha', 'sonia', 'sónia', 'patricia', 'patrícia', 'marta', 
      'luisa', 'luísa', 'joana', 'beatriz', 'carla', 'alberta', 'esperanca', 'esperança',
      'dulce', 'celeste', 'zaida', 'amina', 'zainabo', 'aida', 'leila', 'rosa', 'ivone',
      'elsa', 'aurora', 'paula', 'vanessa', 'claudia', 'cláudia', 'telma', 'tânia'
    ];
    if (nomesFemininos.includes(primeiro)) return 'Feminino';
    if (primeiro.endsWith('a') && !['juca', 'mussá', 'issa', 'luca', 'sousa', 'baptista'].includes(primeiro)) {
      return 'Feminino';
    }
  }

  return 'Masculino';
}

export function getGenderText(candidato, tipo) {
  const isFem = detectCandidateGender(candidato) === 'Feminino';
  switch (tipo) {
    case 'convocado_titulo':
      return isFem ? 'Convocada para a 2ª Fase: Entrevista Profissional' : 'Convocado para a 2ª Fase: Entrevista Profissional';
    case 'convocado_badge':
      return isFem ? '2ª Fase: Convocada para Entrevista Profissional' : '2ª Fase: Convocado para Entrevista Profissional';
    case 'convocado_timeline':
      return isFem ? 'Convocada' : 'Convocado';
    case 'convocado_mensagem':
      return isFem 
        ? 'Parabéns! A sua candidatura foi aprovada na 1ª Fase de Avaliação Documental. Foi formalmente convocada para a 2ª Fase: Entrevista Profissional perante a Comissão de Júri.'
        : 'Parabéns! A sua candidatura foi aprovada na 1ª Fase de Avaliação Documental. Foi formalmente convocado para a 2ª Fase: Entrevista Profissional perante a Comissão de Júri.';
    case 'admitido_titulo':
      return isFem ? '3ª Fase: Candidata Admitida na Vaga' : '3ª Fase: Candidato Admitido na Vaga';
    case 'admitido_badge':
      return isFem ? '3ª Fase: Admitida - Provimento Efetivo' : '3ª Fase: Admitido - Provimento Efetivo';
    case 'admitido_timeline':
      return isFem ? 'Admitida 🎉' : 'Admitido 🎉';
    case 'admitido_card':
      return isFem ? 'Candidata Admitida com Sucesso!' : 'Candidato Admitido com Sucesso!';
    case 'suplente_titulo':
      return isFem ? '3ª Fase: Aprovada como Suplente (Lista de Reserva)' : '3ª Fase: Aprovado como Suplente (Lista de Reserva)';
    case 'suplente_badge':
      return isFem ? '3ª Fase: Aprovada - Suplente (Lista de Reserva)' : '3ª Fase: Aprovado - Suplente (Lista de Reserva)';
    case 'excluido_titulo':
      return isFem ? 'Candidata Não Aprovada no Concurso' : 'Candidato Não Aprovado no Concurso';
    case 'excluido_badge':
      return isFem ? 'Candidata Excluída do Concurso' : 'Candidato Excluído do Concurso';
    case 'excluido_timeline':
      return isFem ? 'Excluída' : 'Excluído';
    case 'candidato':
      return isFem ? 'Candidata' : 'Candidato';
    default:
      return isFem ? 'Convocada' : 'Convocado';
  }
}

// Candidaturas de Demonstração para Consulta Instantânea e Gestão do Concurso
// Estrutura Oficial SERNIC:
// 1ª Fase: 'Em Análise Documental'
// 2ª Fase: 'Entrevista Profissional' (Aprovado na 1ª fase documental)
// 3ª Fase / Desfecho Final: 'Admitido' | 'Aprovado (Suplente)' | 'Excluído'

// Lista de Dados Base: 20 Candidatos Moçambicanos Inscritos no Concurso
export const CANDIDATOS_BASE_20 = [
  {
    codigo: 'SERNIC-2026-00001',
    nome: 'Armando Carlos Mondlane',
    genero: 'Masculino',
    bi: '110100234567M',
    nuit: '100234567',
    nasc: '1998-05-14',
    idade: 28,
    tel: '+258 84 123 4567',
    email: 'armando.mondlane@gmail.com',
    prov: 'Maputo Cidade',
    dist: 'KaMpfumo',
    morada: 'Av. Eduardo Mondlane, Prédio 45, 3º Andar',
    pai: 'Carlos Alberto Mondlane',
    mae: 'Amélia Rosa Sitoe',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Direito e Ciências Criminais',
    inst: 'Universidade Eduardo Mondlane (UEM)',
    ano: 2022,
    media: '16.5',
    dataSub: '2026-10-04T09:30:00Z'
  },
  {
    codigo: 'SERNIC-2026-00002',
    nome: 'Maria Helena Nhantumbo',
    genero: 'Feminino',
    bi: '100200345678A',
    nuit: '100345678',
    nasc: '1997-08-22',
    idade: 29,
    tel: '+258 84 987 6543',
    email: 'maria.nhantumbo@outlook.com',
    prov: 'Sofala',
    dist: 'Beira',
    morada: 'Bairro do Chaimite, Rua das Acácias, Casa 12',
    pai: 'Helena Nhantumbo',
    mae: 'Júlia Manuel Cossa',
    vagaId: 'VAG-2026-03',
    vagaTitulo: 'Especialista em Cibersegurança e Crimes Cibernéticos',
    carreira: 'Inteligência Digital e Cibercrime',
    curso: 'Engenharia Informática e Telecomunicações',
    inst: 'Universidade Zambeze (UniZambeze)',
    ano: 2021,
    media: '17.2',
    dataSub: '2026-10-05T14:15:00Z'
  },
  {
    codigo: 'SERNIC-2026-00003',
    nome: 'Eusébio João Sitoe',
    genero: 'Masculino',
    bi: '120300456789B',
    nuit: '100876543',
    nasc: '1995-12-03',
    idade: 31,
    tel: '+258 82 456 7890',
    email: 'eusebio.sitoe@gmail.com',
    prov: 'Gaza',
    dist: 'Xai-Xai',
    morada: 'Av. Samora Machel, Quarteirão 8, Casa 14',
    pai: 'João Gabriel Sitoe',
    mae: 'Marta Afonso Tembe',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Direito e Legislação Penal',
    inst: 'Universidade São Tomás de Moçambique',
    ano: 2020,
    media: '15.4',
    dataSub: '2026-10-06T11:00:00Z'
  },
  {
    codigo: 'SERNIC-2026-00004',
    nome: 'Fátima Zaida Abdala',
    genero: 'Feminino',
    bi: '030400567890C',
    nuit: '100456789',
    nasc: '1999-03-18',
    idade: 27,
    tel: '+258 86 345 6789',
    email: 'fatima.abdala@hotmail.com',
    prov: 'Nampula',
    dist: 'Nampula Cidade',
    morada: 'Bairro Muatala, Av. das FPLM, Casa 44',
    pai: 'Zaida Abdala',
    mae: 'Amina Selemane',
    vagaId: 'VAG-2026-02',
    vagaTitulo: 'Perito Forense Balístico e Dactiloscópico',
    carreira: 'Criminalística e Ciências Forenses',
    curso: 'Química Forense e Balística',
    inst: 'Universidade Lúrio (UniLúrio)',
    ano: 2022,
    media: '16.8',
    dataSub: '2026-10-07T08:45:00Z'
  },
  {
    codigo: 'SERNIC-2026-00005',
    nome: 'Rogério Américo Chissano',
    genero: 'Masculino',
    bi: '110500678901D',
    nuit: '100987654',
    nasc: '1993-07-25',
    idade: 33,
    tel: '+258 87 234 5678',
    email: 'rogerio.chissano@gmail.com',
    prov: 'Inhambane',
    dist: 'Maxixe',
    morada: 'Bairro Agostinho Neto, Rua 3, Casa 55',
    pai: 'Américo Chissano',
    mae: 'Filomena Cossa',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Ciências Policiais e Investigação Criminal',
    inst: 'Academia de Ciências Policiais (ACIPOL)',
    ano: 2019,
    media: '16.0',
    dataSub: '2026-10-08T10:10:00Z'
  },
  {
    codigo: 'SERNIC-2026-00006',
    nome: 'Cecília Marta Manjate',
    genero: 'Feminino',
    bi: '100600789012E',
    nuit: '100567890',
    nasc: '2000-01-14',
    idade: 26,
    tel: '+258 84 876 5432',
    email: 'cecilia.manjate@gmail.com',
    prov: 'Maputo Província',
    dist: 'Matola',
    morada: 'Bairro da Matola D, Rua da Liberdade 18',
    pai: 'Marta Manjate',
    mae: 'Esperança Mabote',
    vagaId: 'VAG-2026-04',
    vagaTitulo: 'Técnico Especialista em Medicina Legal e Toxicologia',
    carreira: 'Medicina Legal e Toxicologia Forense',
    curso: 'Biologia e Bioquímica Clínica',
    inst: 'Universidade Eduardo Mondlane (UEM)',
    ano: 2023,
    media: '15.9',
    dataSub: '2026-10-09T13:20:00Z'
  },
  {
    codigo: 'SERNIC-2026-00007',
    nome: 'Celso Salvador Tembe',
    genero: 'Masculino',
    bi: '110700890123F',
    nuit: '100678901',
    nasc: '1996-09-30',
    idade: 30,
    tel: '+258 82 765 4321',
    email: 'celso.tembe@outlook.com',
    prov: 'Manica',
    dist: 'Chimoio',
    morada: 'Bairro 25 de Junho, Rua 7, Casa 29, Chimoio',
    pai: 'Salvador Tembe',
    mae: 'Teresa Banze',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Direito Público e Processual',
    inst: 'Universidade Católica de Moçambique (UCM)',
    ano: 2021,
    media: '15.5',
    dataSub: '2026-10-10T09:15:00Z'
  },
  {
    codigo: 'SERNIC-2026-00008',
    nome: 'Amina Zainabo Mussa',
    genero: 'Feminino',
    bi: '040800901234G',
    nuit: '100789012',
    nasc: '1998-11-05',
    idade: 28,
    tel: '+258 84 654 3210',
    email: 'amina.mussa@gmail.com',
    prov: 'Cabo Delgado',
    dist: 'Pemba',
    morada: 'Bairro de Paquitequete, Rua do Porto, Casa 15',
    pai: 'Zainabo Mussa',
    mae: 'Mariamo Assane',
    vagaId: 'VAG-2026-03',
    vagaTitulo: 'Especialista em Cibersegurança e Crimes Cibernéticos',
    carreira: 'Inteligência Digital e Cibercrime',
    curso: 'Tecnologias de Informação e Criptografia',
    inst: 'Universidade Lúrio (UniLúrio)',
    ano: 2022,
    media: '17.0',
    dataSub: '2026-10-11T15:40:00Z'
  },
  {
    codigo: 'SERNIC-2026-00009',
    nome: 'Nelson Paulo Macamo',
    genero: 'Masculino',
    bi: '110900012345H',
    nuit: '100890123',
    nasc: '1994-04-12',
    idade: 32,
    tel: '+258 86 543 2109',
    email: 'nelson.macamo@yahoo.com',
    prov: 'Tete',
    dist: 'Moatize',
    morada: 'Bairro Francisco Manyanga, Rua Central 88',
    pai: 'Paulo Macamo',
    mae: 'Isabel Mondlane',
    vagaId: 'VAG-2026-02',
    vagaTitulo: 'Perito Forense Balístico e Dactiloscópico',
    carreira: 'Criminalística e Ciências Forenses',
    curso: 'Física Aplicada e Peritagem Balística',
    inst: 'Universidade Eduardo Mondlane (UEM)',
    ano: 2020,
    media: '16.4',
    dataSub: '2026-10-12T11:25:00Z'
  },
  {
    codigo: 'SERNIC-2026-00010',
    nome: 'Dulce Esperança Langa',
    genero: 'Feminino',
    bi: '101000123456I',
    nuit: '100901234',
    nasc: '2001-06-20',
    idade: 25,
    tel: '+258 87 432 1098',
    email: 'dulce.langa@gmail.com',
    prov: 'Gaza',
    dist: 'Chókwè',
    morada: 'Bairro 3, Rua dos Pioneiros, Casa 10',
    pai: 'Esperança Langa',
    mae: 'Carla Nhamposse',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Criminologia e Segurança Pública',
    inst: 'Instituto Superior de Relações Internacionais (ISRI)',
    ano: 2024,
    media: '16.1',
    dataSub: '2026-10-13T10:00:00Z'
  },
  {
    codigo: 'SERNIC-2026-00011',
    nome: 'Dr. Inácio Bernardo Cossa',
    genero: 'Masculino',
    bi: '111100234567J',
    nuit: '100012345',
    nasc: '1992-02-17',
    idade: 34,
    tel: '+258 84 321 0987',
    email: 'inacio.cossa@med.uem.mz',
    prov: 'Maputo Cidade',
    dist: 'KaMavota',
    morada: 'Av. de Moçambique, Bairro do Jardim, Prédio 12',
    pai: 'Bernardo Cossa',
    mae: 'Lucinda Matsinhe',
    vagaId: 'VAG-2026-04',
    vagaTitulo: 'Técnico Especialista em Medicina Legal e Toxicologia',
    carreira: 'Medicina Legal e Toxicologia Forense',
    curso: 'Medicina Geral e Patologia Forense',
    inst: 'Faculdade de Medicina - UEM',
    ano: 2018,
    media: '16.7',
    dataSub: '2026-10-14T08:30:00Z'
  },
  {
    codigo: 'SERNIC-2026-00012',
    nome: 'Sónia Patrícia Mabunda',
    genero: 'Feminino',
    bi: '101200345678K',
    nuit: '100123456',
    nasc: '1997-10-09',
    idade: 29,
    tel: '+258 82 210 9876',
    email: 'sonia.mabunda@gmail.com',
    prov: 'Zambézia',
    dist: 'Quelimane',
    morada: 'Bairro Coalane, Av. Samora Machel 104',
    pai: 'Patrício Mabunda',
    mae: 'Laura Machava',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Direito Forense e Direitos Fundamentais',
    inst: 'Universidade Zambeze (UniZambeze)',
    ano: 2022,
    media: '15.7',
    dataSub: '2026-10-15T12:00:00Z'
  },
  {
    codigo: 'SERNIC-2026-00013',
    nome: 'Alberto Zacarias Guambe',
    genero: 'Masculino',
    bi: '111300456789L',
    nuit: '100234560',
    nasc: '1999-12-28',
    idade: 27,
    tel: '+258 84 109 8765',
    email: 'alberto.guambe@gmail.com',
    prov: 'Inhambane',
    dist: 'Vilankulo',
    morada: 'Bairro Central, Rua da Praia 33',
    pai: 'Zacarias Guambe',
    mae: 'Beatriz Chauque',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Sociologia e Investigação Criminal',
    inst: 'Universidade Eduardo Mondlane (UEM)',
    ano: 2023,
    media: '16.3',
    dataSub: '2026-10-16T14:50:00Z'
  },
  {
    codigo: 'SERNIC-2026-00014',
    nome: 'Vanessa Beatriz Chauque',
    genero: 'Feminino',
    bi: '101400567890M',
    nuit: '100345670',
    nasc: '2000-04-03',
    idade: 26,
    tel: '+258 86 098 7654',
    email: 'vanessa.chauque@isctem.ac.mz',
    prov: 'Maputo Província',
    dist: 'Boane',
    morada: 'Bairro Belo Horizonte, Rua 5, Casa 21',
    pai: 'Beatriz Chauque',
    mae: 'Ivone Sitoe',
    vagaId: 'VAG-2026-03',
    vagaTitulo: 'Especialista em Cibersegurança e Crimes Cibernéticos',
    carreira: 'Inteligência Digital e Cibercrime',
    curso: 'Segurança Informática e Computação Forense',
    inst: 'Instituto Superior de Ciências e Tecnologia (ISCTEM)',
    ano: 2024,
    media: '17.3',
    dataSub: '2026-10-17T09:40:00Z'
  },
  {
    codigo: 'SERNIC-2026-00015',
    nome: 'Tomás Gabriel Muthemba',
    genero: 'Masculino',
    bi: '111500678901N',
    nuit: '100456780',
    nasc: '1997-01-21',
    idade: 29,
    tel: '+258 87 987 6540',
    email: 'tomas.muthemba@gmail.com',
    prov: 'Niassa',
    dist: 'Lichinga',
    morada: 'Bairro Popular, Rua do Aeroporto, Casa 9',
    pai: 'Gabriel Muthemba',
    mae: 'Joana Nhavene',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Administração Pública e Criminologia',
    inst: 'Universidade Lúrio (UniLúrio)',
    ano: 2021,
    media: '15.8',
    dataSub: '2026-10-18T11:10:00Z'
  },
  {
    codigo: 'SERNIC-2026-00016',
    nome: 'Tânia Celeste Macuácua',
    genero: 'Feminino',
    bi: '101600789012O',
    nuit: '100567891',
    nasc: '1998-08-15',
    idade: 28,
    tel: '+258 84 876 5430',
    email: 'tania.macuacua@gmail.com',
    prov: 'Gaza',
    dist: 'Bilene',
    morada: 'Praia do Bilene, Rua Principal, Casa 14',
    pai: 'Celeste Macuácua',
    mae: 'Rosa Tembe',
    vagaId: 'VAG-2026-04',
    vagaTitulo: 'Técnico Especialista em Medicina Legal e Toxicologia',
    carreira: 'Medicina Legal e Toxicologia Forense',
    curso: 'Análises Clínicas e Toxicologia Forense',
    inst: 'Universidade Eduardo Mondlane (UEM)',
    ano: 2022,
    media: '16.6',
    dataSub: '2026-10-19T13:30:00Z'
  },
  {
    codigo: 'SERNIC-2026-00017',
    nome: 'Hipólito Manuel Mabote',
    genero: 'Masculino',
    bi: '111700890123P',
    nuit: '100678902',
    nasc: '1996-05-11',
    idade: 30,
    tel: '+258 82 765 4320',
    email: 'hipolito.mabote@outlook.com',
    prov: 'Sofala',
    dist: 'Dondo',
    morada: 'Bairro Mafambisse, Rua 4, Casa 6',
    pai: 'Manuel Mabote',
    mae: 'Elisa Langa',
    vagaId: 'VAG-2026-02',
    vagaTitulo: 'Perito Forense Balístico e Dactiloscópico',
    carreira: 'Criminalística e Ciências Forenses',
    curso: 'Ciências Forenses e Identificação Dactiloscópica',
    inst: 'Academia de Ciências Policiais (ACIPOL)',
    ano: 2021,
    media: '16.2',
    dataSub: '2026-10-20T10:45:00Z'
  },
  {
    codigo: 'SERNIC-2026-00018',
    nome: 'Elsa Carina Chirindza',
    genero: 'Feminino',
    bi: '101800901234Q',
    nuit: '100789013',
    nasc: '1999-09-02',
    idade: 27,
    tel: '+258 84 654 3219',
    email: 'elsa.chirindza@gmail.com',
    prov: 'Maputo Cidade',
    dist: 'KaMaxakeni',
    morada: 'Bairro da Polana Caniço B, Rua 3, Casa 45',
    pai: 'Carina Chirindza',
    mae: 'Helena Mondlane',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Direito Processual Penal',
    inst: 'Universidade Eduardo Mondlane (UEM)',
    ano: 2023,
    media: '16.4',
    dataSub: '2026-10-21T09:00:00Z'
  },
  {
    codigo: 'SERNIC-2026-00019',
    nome: 'Jaime Osvaldo Bila',
    genero: 'Masculino',
    bi: '111900012345R',
    nuit: '100890124',
    nasc: '1995-03-30',
    idade: 31,
    tel: '+258 86 543 2108',
    email: 'jaime.bila@ucm.ac.mz',
    prov: 'Gaza',
    dist: 'Mandlakazi',
    morada: 'Bairro Alto, Av. Eduardo Mondlane, Casa 11',
    pai: 'Osvaldo Bila',
    mae: 'Teresa Sitoe',
    vagaId: 'VAG-2026-01',
    vagaTitulo: 'Investigador Criminal de 2ª Classe',
    carreira: 'Investigação Criminal',
    curso: 'Direito e Investigação Forense',
    inst: 'Universidade Católica de Moçambique (UCM)',
    ano: 2020,
    media: '15.6',
    dataSub: '2026-10-22T14:10:00Z'
  },
  {
    codigo: 'SERNIC-2026-00020',
    nome: 'Leila Zainab Daúde',
    genero: 'Feminino',
    bi: '032000123456S',
    nuit: '100901235',
    nasc: '2000-11-19',
    idade: 26,
    tel: '+258 87 432 1097',
    email: 'leila.daude@unilurio.ac.mz',
    prov: 'Nampula',
    dist: 'Nacala-Porto',
    morada: 'Bairro Triângulo, Rua do Porto Comercial 78',
    pai: 'Zainab Daúde',
    mae: 'Fátima Mussa',
    vagaId: 'VAG-2026-03',
    vagaTitulo: 'Especialista em Cibersegurança e Crimes Cibernéticos',
    carreira: 'Inteligência Digital e Cibercrime',
    curso: 'Engenharia Informática e Defesa de Redes',
    inst: 'Universidade Lúrio (UniLúrio)',
    ano: 2024,
    media: '17.1',
    dataSub: '2026-10-23T11:35:00Z'
  }
];

// Conjunto Oficial dos 20 Candidatos Inscritos (Somente na Inscrição / 1ª Fase Documental)
export const INITIAL_CANDIDATURAS_CONSULTA = CANDIDATOS_BASE_20.map((c, i) => {
  const isFem = c.genero === 'Feminino';
  const fotoUrl = isFem ? CANDIDATO_PHOTOS_FEMALE[i % CANDIDATO_PHOTOS_FEMALE.length] : CANDIDATO_PHOTOS_MALE[i % CANDIDATO_PHOTOS_MALE.length];
  return {
    codigoCandidatura: c.codigo,
    numeroCandidato: String(i + 1).padStart(5, '0'),
    biNumero: c.bi,
    nuit: c.nuit,
    nomeCompleto: c.nome,
    fotoUrl,
    validacaoFacial: getDefaultValidacaoFacial('Em Análise Documental'),
    genero: c.genero,
    dataNascimento: c.nasc,
    idade: c.idade,
    telefone: c.tel,
    email: c.email,
    provincia: c.prov,
    distrito: c.dist,
    morada: c.morada,
    filiacaoPai: c.pai,
    filiacaoMae: c.mae,
    estadoCivil: i % 2 === 0 ? 'Solteiro(a)' : 'Casado(a)',
    vagaId: c.vagaId,
    vagaTitulo: c.vagaTitulo,
    carreira: c.carreira,
    dataSubmissao: c.dataSub,
    status: 'Em Análise Documental',
    faseAtual: 1,
    habilitacoes: {
      grau: 'Licenciatura',
      curso: c.curso,
      instituicao: c.inst,
      anoConclusao: c.ano,
      mediaFinal: c.media
    },
    documentos: [
      { id: 'doc-bi', tipo: 'Bilhete de Identidade Autenticado', status: 'Validado', tamanho: '1.2 MB', data: c.dataSub.split('T')[0] },
      { id: 'doc-cert', tipo: 'Certificado de Habilitações Literárias', status: 'Validado', tamanho: '2.4 MB', data: c.dataSub.split('T')[0] },
      { id: 'doc-crim', tipo: 'Certidão de Registo Criminal', status: 'Validado', tamanho: '850 KB', data: c.dataSub.split('T')[0] },
      { id: 'doc-med', tipo: 'Atestado Médico Oficial', status: 'Validado', tamanho: '910 KB', data: c.dataSub.split('T')[0] },
      { id: 'doc-mil', tipo: 'Declaração de Serviço Militar Regularizado', status: 'Validado', tamanho: '1.1 MB', data: c.dataSub.split('T')[0] },
      { id: 'doc-cv', tipo: 'Curriculum Vitae e Requerimento', status: 'Validado', tamanho: '1.7 MB', data: c.dataSub.split('T')[0] }
    ],
    detalhesFase: {
      titulo: '1ª Fase: Avaliação Documental em Curso',
      dataEvento: 'Conforme calendário oficial do Edital',
      local: `Delegação Provincial do SERNIC - ${c.prov}`,
      observacoes: 'Processo em análise documental pelo júri examinador.',
      mensagemComissao: 'A sua candidatura foi registada com sucesso e encontra-se na 1ª Fase de Avaliação Documental a aguardar apreciação do Júri.'
    },
    deliberacaoJuri: {
      decisao: 'Em Análise Documental',
      dataDeliberacao: null,
      operador: null,
      notaFinal: null,
      motivoExclusao: null,
      parecer: 'Processo na fila de triagem documental da comissão de júri.'
    },
    historico: [
      { data: c.dataSub.split('T')[0], etapa: 'Inscrição Submetida', descricao: 'Processo registado no módulo Inscritos no Concurso.' },
      { data: c.dataSub.split('T')[0], etapa: '1ª Fase: Avaliação Documental', descricao: 'Início da conferência de conformidade documental pelo júri.' }
    ]
  };
});

export const PROVINCIAS_GEOGRAFICAS = [
  'Maputo Cidade',
  'Maputo Província',
  'Gaza',
  'Inhambane',
  'Sofala',
  'Manica',
  'Tete',
  'Zambézia',
  'Nampula',
  'Cabo Delgado',
  'Niassa'
];

// Províncias e Unidades de Lotação do SERNIC: 12 unidades (Direcção Geral + 11 Províncias)
export const PROVINCIAS_MOCAMBIQUE = [
  'Direcção Geral',
  ...PROVINCIAS_GEOGRAFICAS
];

// Helper para validar NUIT Moçambicano (9 dígitos numéricos)
export function validarNUIT(nuit) {
  const limpo = String(nuit || '').replace(/\D/g, '');
  return limpo.length === 9;
}

// Helper para validar BI Moçambicano (12 dígitos numéricos seguidos de 1 letra, ex: 000000000000M)
export function validarBI(bi) {
  const padrao = /^[0-9]{12}[A-Za-z]$/;
  return padrao.test(String(bi || '').trim());
}

// Helper para validar telefone moçambicano (+258 8X XXX XXXX ou 8X XXX XXXX ou exemplo fictício +258 000 000 000)
export function validarTelefoneMZ(tel) {
  const limpo = String(tel || '').replace(/\D/g, '');
  if (limpo.startsWith('258') && limpo.length === 12) {
    const ddd = limpo.substring(3, 5);
    return ['82', '83', '84', '85', '86', '87', '00'].includes(ddd);
  }
  if (limpo.length === 9) {
    const ddd = limpo.substring(0, 2);
    return ['82', '83', '84', '85', '86', '87', '00'].includes(ddd);
  }
  return false;
}

// Helper para formatar o telefone mantendo o prefixo fixo +258 e padrão +258 000 000 000
export function formatTelefoneMZInput(val) {
  if (val === undefined || val === null) return '+258 000 000 000';
  let str = String(val);
  if (!str.trim()) return '+258 ';

  let raw = str.trim();
  if (raw.startsWith('+258')) {
    raw = raw.slice(4);
  } else if (raw.startsWith('258')) {
    raw = raw.slice(3);
  } else if (raw.startsWith('+')) {
    raw = raw.slice(1);
  }

  const digits = raw.replace(/\D/g, '').slice(0, 9);
  if (!digits) {
    return '+258 ';
  }
  if (digits.length <= 3) {
    return `+258 ${digits}`;
  }
  if (digits.length <= 6) {
    return `+258 ${digits.slice(0, 3)} ${digits.slice(3)}`;
  }
  return `+258 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)}`;
}

const WEAK_PASSWORDS = new Set([
  '12345678', '123456789', 'password', 'password123', 'admin123',
  'admin2026', 'sernic2026', 'buenaverte', 'buenaverte7', 'gestor123',
  'tecnico123', 'qwerty123', 'abc12345'
]);

// Avaliador de Segurança da Palavra-passe alinhado com a política do servidor (mínimo 8 caracteres, maiúsculas, minúsculas e números)
export function evaluatePasswordStrength(password) {
  const pwd = String(password || '');
  if (!pwd) {
    return {
      level: 'Vazia',
      label: 'Insira a palavra-passe',
      color: '#94a3b8',
      percent: 0,
      isValid: false,
      feedback: 'Mínimo 8 caracteres com letras maiúsculas, minúsculas e números.'
    };
  }

  if (WEAK_PASSWORDS.has(pwd.trim().toLowerCase())) {
    return {
      level: 'Fraca',
      label: 'Nível: Não aceite (Comum)',
      color: '#ef4444',
      percent: 25,
      isValid: false,
      feedback: 'Esta palavra-passe é demasiado comum. Escolha uma combinação única.'
    };
  }

  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasDigit = /\d/.test(pwd);
  const hasSymbol = /[^a-zA-Z0-9]/.test(pwd);

  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (pwd.length >= 12) score += 1;
  if (hasLower && hasUpper) score += 1;
  if (hasDigit) score += 1;
  if (hasSymbol) score += 1;

  if (pwd.length < 8 || !hasLower || !hasUpper || !hasDigit) {
    return {
      level: 'Baixo',
      label: 'Nível: Baixo (Não aceite)',
      color: '#ef4444',
      percent: 33,
      isValid: false,
      feedback: 'Obrigatório mínimo 8 caracteres com maiúsculas, minúsculas e números.'
    };
  } else if (score <= 3) {
    return {
      level: 'Normal',
      label: 'Nível: Médio / Normal (Aceite)',
      color: '#f59e0b',
      percent: 66,
      isValid: true,
      feedback: 'Segurança adequada e aceite pela política institucional.'
    };
  } else {
    return {
      level: 'Forte',
      label: 'Nível: Forte (Excelente)',
      color: '#16a34a',
      percent: 100,
      isValid: true,
      feedback: 'Excelente protecção de segurança recomendada.'
    };
  }
}

// ========================================================
// PERSISTÊNCIA EM LOCALSTORAGE & HELPERS DE CONEXÃO
// ========================================================

const STORAGE_KEY_CANDIDATURAS = 'sernic_concurso_candidaturas_v8';
const STORAGE_KEY_DELETED_CANDIDATURAS = 'sernic_candidaturas_eliminadas_permanente_v1';
const STORAGE_KEY_LISTAS = 'sernic_concurso_listas_v2';
const STORAGE_KEY_AUDITORIA = 'sernic_concurso_auditoria_v2';
const STORAGE_KEY_VAGAS = 'sernic_concurso_vagas_v2';

// ========================================================
// CRUD DE VAGAS / CONCURSOS OFICIAIS
// ========================================================

export function getStoredVagas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VAGAS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Erro ao ler vagas do localStorage', e);
  }
  try {
    localStorage.setItem(STORAGE_KEY_VAGAS, JSON.stringify(INITIAL_VAGAS));
  } catch {}
  return INITIAL_VAGAS;
}

export function saveStoredVagas(list) {
  try {
    localStorage.setItem(STORAGE_KEY_VAGAS, JSON.stringify(list));
    // Dispara evento para sincronização instantânea entre abas e módulos
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sernic-vagas-updated', { detail: list }));
    }
  } catch (e) {
    console.warn('Erro ao salvar vagas no localStorage', e);
  }
  return list;
}

export function createStoredVaga(vagaData, operador = 'Direcção de Recursos Humanos - SERNIC') {
  const list = getStoredVagas();
  const year = new Date().getFullYear();
  const nextNum = list.length + 1;
  const newId = vagaData.id || `VAG-${year}-${String(nextNum).padStart(2, '0')}`;
  
  const novaVaga = {
    id: newId,
    codigoEdital: vagaData.codigoEdital || `Aviso n.º 0${nextNum}/SERNIC-DG/DRH/${year}`,
    titulo: vagaData.titulo || 'Nova Carreira SERNIC',
    carreira: vagaData.carreira || 'Investigação Criminal e Instrução Processual',
    regime: vagaData.regime || 'Carreira de Regime Especial - SERNIC',
    vagas: Number(vagaData.vagas) || 10,
    local: vagaData.local || 'Nacional',
    dataAbertura: vagaData.dataAbertura || new Date().toISOString().split('T')[0],
    dataLimite: vagaData.dataLimite || '2026-12-31',
    status: vagaData.status || 'Aberto',
    remuneracao: vagaData.remuneracao || 'Tabela Salarial Única (TSU) + Subsídio de Risco',
    requisitosGerais: Array.isArray(vagaData.requisitosGerais) ? vagaData.requisitosGerais : [
      'Nacionalidade Moçambicana originária;',
      'Idade entre 21 e 35 anos;',
      'Registo criminal limpo e idoneidade moral comprovada.'
    ],
    requisitosEspecificos: Array.isArray(vagaData.requisitosEspecificos) ? vagaData.requisitosEspecificos : [
      'Licenciatura ou formação específica na área correspondente;',
      'Robustez física e psicológica comprovada por junta médica.'
    ],
    fasesConcurso: Array.isArray(vagaData.fasesConcurso) && vagaData.fasesConcurso.length > 0 ? vagaData.fasesConcurso : [
      { fase: 1, nome: 'Triagem Documental e Homologação' },
      { fase: 2, nome: 'Prova Escrita de Conhecimentos' },
      { fase: 3, nome: 'Exames Médicos e Psicotécnicos' },
      { fase: 4, nome: 'Curso de Formação Básica Oficial' }
    ]
  };

  const updatedList = [novaVaga, ...list];
  saveStoredVagas(updatedList);

  addStoredAuditoria({
    acao: 'Abertura de Novo Concurso / Vaga',
    candidato: `${novaVaga.titulo} (${novaVaga.codigoEdital})`,
    estadoAnterior: 'Inexistente',
    novoEstado: novaVaga.status,
    motivo: `Criação de concurso com quota de ${novaVaga.vagas} vagas para ${novaVaga.local}`,
    operador: operador
  });

  return novaVaga;
}

export function updateStoredVaga(id, updates, operador = 'Direcção de Recursos Humanos - SERNIC') {
  const list = getStoredVagas();
  const index = list.findIndex(v => v.id === id);
  if (index === -1) return null;

  const current = list[index];
  const updatedVaga = {
    ...current,
    ...updates,
    vagas: updates.vagas !== undefined ? Number(updates.vagas) : current.vagas
  };

  list[index] = updatedVaga;
  saveStoredVagas(list);

  addStoredAuditoria({
    acao: 'Atualização de Concurso / Edital',
    candidato: `${updatedVaga.titulo} (${updatedVaga.codigoEdital})`,
    estadoAnterior: current.status,
    novoEstado: updatedVaga.status,
    motivo: updates.motivoAudit || `Atualização de parâmetros e requisitos da carreira (${updatedVaga.vagas} vagas)`,
    operador: operador
  });

  return updatedVaga;
}

export function deleteStoredVaga(id, operador = 'Direcção de Recursos Humanos - SERNIC') {
  const list = getStoredVagas();
  const target = list.find(v => v.id === id);
  if (!target) return false;

  const updatedList = list.filter(v => v.id !== id);
  saveStoredVagas(updatedList);

  addStoredAuditoria({
    acao: 'Revogação / Exclusão de Concurso',
    candidato: `${target.titulo} (${target.codigoEdital})`,
    estadoAnterior: target.status,
    novoEstado: 'Revogado / Excluído',
    motivo: `Cancelamento ou remoção do edital do catálogo público`,
    operador: operador
  });

  return true;
}

/**
 * Verifica com rigor regulamentar se o prazo legal de submissão de documentos / candidatura expirou.
 * A submissão encerra impreterivelmente às 23:59:59.999 do dia estabelecido em dataLimite.
 * @param {string|Date} dataLimite - Data no formato YYYY-MM-DD ou objeto Date
 * @returns {boolean} true se expirou, false se ainda está dentro do prazo legal
 */
export function isPrazoSubmissaoExpirado(dataLimite) {
  if (!dataLimite) return false;
  try {
    let ano, mes, dia;
    if (typeof dataLimite === 'string' && dataLimite.includes('-')) {
      const parts = dataLimite.split('T')[0].split('-');
      ano = parseInt(parts[0], 10);
      mes = parseInt(parts[1], 10) - 1;
      dia = parseInt(parts[2], 10);
    } else {
      const d = new Date(dataLimite);
      if (isNaN(d.getTime())) return false;
      ano = d.getFullYear();
      mes = d.getMonth();
      dia = d.getDate();
    }
    const prazoLimite = new Date(ano, mes, dia, 23, 59, 59, 999);
    const agora = new Date();
    return agora.getTime() > prazoLimite.getTime();
  } catch (e) {
    console.warn('Erro ao verificar prazo de submissão', e);
    return false;
  }
}

/**
 * Formata a data limite por extenso para avisos legais de encerramento do concurso.
 * Ex: "30 de Novembro de 2026 às 23:59h"
 */
export function formatarDataLimiteExtenso(dataLimite) {
  if (!dataLimite) return 'Data não especificada';
  try {
    let ano, mes, dia;
    if (typeof dataLimite === 'string' && dataLimite.includes('-')) {
      const parts = dataLimite.split('T')[0].split('-');
      ano = parseInt(parts[0], 10);
      mes = parseInt(parts[1], 10) - 1;
      dia = parseInt(parts[2], 10);
    } else {
      const d = new Date(dataLimite);
      ano = d.getFullYear();
      mes = d.getMonth();
      dia = d.getDate();
    }
    const meses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${dia} de ${meses[mes] || ''} de ${ano} às 23:59h`;
  } catch {
    return String(dataLimite);
  }
}

/**
 * Retorna o estado estatutário efetivo de uma vaga/concurso.
 * Se o prazo tiver expirado, retorna 'Encerrado (Prazo Expirado)'.
 */
export function getStatusEfetivoVaga(vaga) {
  if (!vaga) return 'Inativo';
  if (isPrazoSubmissaoExpirado(vaga.dataLimite)) {
    return 'Encerrado (Prazo Expirado)';
  }
  return vaga.status || 'Aberto';
}

/**
 * Garante unicidade estrita de cada candidato no concurso público.
 * Cada candidato é único: elimina quaisquer repetições ou duplicações por Bilhete de Identidade (BI), NUIT ou Código de Candidatura.
 */
export function deduplicateCandidaturas(list) {
  if (!Array.isArray(list)) return [];
  const seenBi = new Set();
  const seenNuit = new Set();
  const seenCodigo = new Set();
  const uniqueList = [];

  for (const c of list) {
    if (!c) continue;
    
    // Normalização das chaves únicas do cidadão moçambicano
    const bi = c.biNumero ? String(c.biNumero).trim().toUpperCase() : null;
    const nuit = c.nuit ? String(c.nuit).trim() : null;
    const codigo = c.codigoCandidatura ? String(c.codigoCandidatura).trim().toUpperCase() : null;

    // Se já foi registado por BI, NUIT ou Código, é uma repetição/duplicado -> ignora
    if (bi && seenBi.has(bi)) continue;
    if (nuit && seenNuit.has(nuit)) continue;
    if (codigo && seenCodigo.has(codigo)) continue;

    if (bi) seenBi.add(bi);
    if (nuit) seenNuit.add(nuit);
    if (codigo) seenCodigo.add(codigo);

    uniqueList.push(c);
  }

  return uniqueList;
}

/**
 * Retorna o número de candidato sequencial (00001 assim em diante)
 * de acordo com a ordem de submissão do concurso.
 */
export function getCandidateSeqNumber(candidato, allCandidatos = null) {
  if (!candidato) return '00001';
  if (candidato.numeroCandidato) {
    const num = parseInt(candidato.numeroCandidato, 10);
    if (!isNaN(num) && num > 0) return String(num).padStart(5, '0');
  }
  const list = allCandidatos || getStoredCandidaturas();
  const index = list.findIndex(c => 
    (c.codigoCandidatura && candidato.codigoCandidatura && c.codigoCandidatura === candidato.codigoCandidatura) ||
    (c.biNumero && candidato.biNumero && c.biNumero.trim().toUpperCase() === candidato.biNumero.trim().toUpperCase()) ||
    (c.nuit && candidato.nuit && c.nuit.trim() === candidato.nuit.trim())
  );
  const seq = index >= 0 ? index + 1 : list.length + 1;
  return String(seq).padStart(5, '0');
}

export function getStoredDeletedCandidaturas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DELETED_CANDIDATURAS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('Erro ao ler candidaturas eliminadas', e);
  }
  return [];
}

export function saveStoredDeletedCandidaturas(deletedCodigos) {
  try {
    localStorage.setItem(STORAGE_KEY_DELETED_CANDIDATURAS, JSON.stringify(deletedCodigos));
  } catch (e) {
    console.warn('Erro ao salvar candidaturas eliminadas', e);
  }
}

export function getStoredCandidaturas() {
  const deletedSet = new Set(getStoredDeletedCandidaturas());
  const SEED_TAG_20 = 'sernic_seed_20_inscritos_v1';
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem(SEED_TAG_20) !== 'true') {
      localStorage.setItem(SEED_TAG_20, 'true');
      const initial20 = deduplicateCandidaturas(INITIAL_CANDIDATURAS_CONSULTA);
      localStorage.setItem(STORAGE_KEY_CANDIDATURAS, JSON.stringify(initial20));
      return initial20;
    }
  } catch {}

  try {
    const raw = localStorage.getItem(STORAGE_KEY_CANDIDATURAS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // Filtra candidaturas que foram eliminadas definitivamente
        const activeParsed = parsed.filter(c => !deletedSet.has(c.codigoCandidatura));
        const uniqueParsed = deduplicateCandidaturas(activeParsed);
        let hasChanges = uniqueParsed.length !== parsed.length;

        const normalized = uniqueParsed.map((c, i) => {
          let updated = { ...c };
          const isFem = detectCandidateGender(c) === 'Feminino';

          // Assegura número sequencial 00001 em diante
          if (!updated.numeroCandidato) {
            hasChanges = true;
            updated.numeroCandidato = String(i + 1).padStart(5, '0');
          }

          if (!updated.fotoUrl || !updated.validacaoFacial) {
            hasChanges = true;
            const fallback = INITIAL_CANDIDATURAS_CONSULTA.find(x => x.codigoCandidatura === c.codigoCandidatura) || INITIAL_CANDIDATURAS_CONSULTA[i % INITIAL_CANDIDATURAS_CONSULTA.length];
            updated.fotoUrl = updated.fotoUrl || fallback?.fotoUrl || getCandidatePhotoUrl(updated.genero, i);
            updated.validacaoFacial = updated.validacaoFacial || fallback?.validacaoFacial || getDefaultValidacaoFacial(updated.status);
          }

          // Garantir que candidatos admitidos contêm o perfil do homologador
          if (
            (updated.status?.includes('Admitid') || updated.status === 'Entrevista Profissional' || updated.status?.includes('Suplente')) &&
            !updated.admitidoPor
          ) {
            hasChanges = true;
            updated.admitidoPor = {
              nome: 'Dr. Alberto Chissano',
              cargo: 'Presidente do Júri de Seleção',
              perfil: 'Gestor Autorizado DRH / SERNIC',
              despacho: `DSP-HOM-SERNIC-2026/${updated.numeroCandidato || '00001'}`,
              dataHomologacao: '20/10/2026 às 14:30',
              timestamp: '2026-10-20T12:30:00Z'
            };
          }

          // Normalizar títulos e mensagens para remover Convocado(a) e aplicar gênero inteligente
          if (updated.detalhesFase?.titulo?.includes('Convocado(a)') || updated.detalhesFase?.mensagemComissao?.includes('convocado(a)')) {
            hasChanges = true;
            updated.detalhesFase = {
              ...updated.detalhesFase,
              titulo: isFem ? 'Convocada para 2ª Fase: Entrevista Profissional' : 'Convocado para 2ª Fase: Entrevista Profissional',
              mensagemComissao: isFem
                ? 'Parabéns! A sua candidatura foi aprovada na 1ª Fase de Avaliação Documental. Foi formalmente convocada para a 2ª Fase: Entrevista Profissional perante a Comissão de Júri.'
                : 'Parabéns! A sua candidatura foi aprovada na 1ª Fase de Avaliação Documental. Foi formalmente convocado para a 2ª Fase: Entrevista Profissional perante a Comissão de Júri.'
            };
          }
          return updated;
        });

        if (hasChanges) {
          saveStoredCandidaturas(normalized);
        }
        return normalized;
      }
    }
  } catch (e) {
    console.warn('Erro ao ler candidaturas do localStorage', e);
  }
  // Inicializa com as candidaturas padrão, excluindo quaisquer candidaturas eliminadas
  const deduplicatedInitial = deduplicateCandidaturas(
    INITIAL_CANDIDATURAS_CONSULTA.filter(c => !deletedSet.has(c.codigoCandidatura))
  ).map((c, i) => ({
    ...c,
    numeroCandidato: String(i + 1).padStart(5, '0')
  }));
  try {
    localStorage.setItem(STORAGE_KEY_CANDIDATURAS, JSON.stringify(deduplicatedInitial));
  } catch {}
  return deduplicatedInitial;
}

export function saveStoredCandidaturas(list) {
  try {
    // Garante que cada candidato é estritamente único antes de persistir
    const uniqueList = deduplicateCandidaturas(list);
    localStorage.setItem(STORAGE_KEY_CANDIDATURAS, JSON.stringify(uniqueList));
    // Dispara evento para sincronização instantânea entre abas e módulos
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sernic-candidaturas-updated', { detail: uniqueList }));
    }
    return uniqueList;
  } catch (e) {
    console.warn('Erro ao salvar candidaturas no localStorage', e);
  }
  return list;
}

/**
 * Repõe todas as candidaturas no estado inicial (1ª Fase: Em Análise Documental),
 * sem qualquer intervenção ou deliberação do júri, para permitir testar todo o processo de novo.
 */
export function resetStoredCandidaturasParaInicio() {
  const freshList = INITIAL_CANDIDATURAS_CONSULTA.map((c, i) => ({
    ...c,
    numeroCandidato: String(i + 1).padStart(5, '0'),
    status: 'Em Análise Documental',
    faseAtual: 1,
    validacaoFacial: getDefaultValidacaoFacial('Em Análise Documental'),
    deliberacaoJuri: {
      decisao: 'Em Análise Documental',
      dataDeliberacao: null,
      operador: null,
      notaFinal: null,
      motivoExclusao: null,
      parecer: 'Processo na fila de triagem documental da comissão de júri.'
    },
    admitidoPor: null,
    detalhesFase: {
      titulo: '1ª Fase: Avaliação Documental em Curso',
      dataEvento: 'Conforme calendário oficial do Edital',
      local: `Comissão Provincial de Júri - ${c.provincia}`,
      observacoes: 'A aguardar validação dos requisitos e certidões pelo júri examinador.',
      mensagemComissao: 'A sua candidatura foi registada com sucesso e encontra-se na 1ª Fase de Avaliação Documental a aguardar apreciação do Júri.'
    },
    historico: [
      { data: c.dataSubmissao.split('T')[0], etapa: 'Inscrição Submetida', descricao: 'Processo registado no módulo Inscritos no Concurso.' },
      { data: c.dataSubmissao.split('T')[0], etapa: '1ª Fase: Avaliação Documental', descricao: 'Início da conferência de conformidade documental pelo júri.' }
    ]
  }));

  try {
    localStorage.removeItem('sernic_homologacao_desbloqueada');
    localStorage.removeItem(STORAGE_KEY_DELETED_CANDIDATURAS);
  } catch {}

  saveStoredCandidaturas(freshList);
  return freshList;
}

/**
 * Repõe individualmente um candidato no estado inicial (1ª Fase: Em Análise Documental),
 * limpando notas, histórico de deliberações e perfil de admissão para reavaliação do zero.
 */
export function resetStoredCandidaturaIndividual(codigo, operador = 'Comissão de Júri SERNIC') {
  const list = getStoredCandidaturas();
  const index = list.findIndex(c => c.codigoCandidatura === codigo);
  if (index === -1) return null;

  const current = list[index];
  const operadorNome = typeof operador === 'object' ? (operador.name || 'Presidente do Júri') : operador;

  const resetCandidate = {
    ...current,
    status: 'Em Análise Documental',
    faseAtual: 1,
    validacaoFacial: getDefaultValidacaoFacial('Em Análise Documental'),
    deliberacaoJuri: {
      decisao: 'Em Análise Documental',
      dataDeliberacao: null,
      operador: null,
      notaFinal: null,
      motivoExclusao: null,
      parecer: 'Processo na fila de triagem documental da comissão de júri.'
    },
    admitidoPor: null,
    detalhesFase: {
      titulo: '1ª Fase: Avaliação Documental em Curso',
      dataEvento: 'Conforme calendário oficial do Edital',
      local: `Comissão Provincial de Júri - ${current.provincia || 'Maputo'}`,
      observacoes: 'A aguardar validação dos requisitos e certidões pelo júri examinador.',
      mensagemComissao: 'A sua candidatura foi registada com sucesso e encontra-se na 1ª Fase de Avaliação Documental a aguardar apreciação do Júri.'
    },
    historico: [
      ...(current.historico?.slice(0, 2) || [
        { data: (current.dataSubmissao || new Date().toISOString()).split('T')[0], etapa: 'Inscrição Submetida', descricao: 'Processo registado no módulo Inscritos no Concurso.' },
        { data: (current.dataSubmissao || new Date().toISOString()).split('T')[0], etapa: '1ª Fase: Avaliação Documental', descricao: 'Início da conferência de conformidade documental pelo júri.' }
      ]),
      {
        data: new Date().toISOString().split('T')[0],
        etapa: 'Reposição de Candidatura',
        descricao: `Candidatura reposta para a 1ª Fase (Em Análise Documental) por ${operadorNome}. Todas as avaliações foram reiniciadas.`
      }
    ]
  };

  list[index] = resetCandidate;
  saveStoredCandidaturas(list);

  addStoredAuditoria({
    acao: 'Reposição Individual de Candidatura',
    candidato: `${current.nomeCompleto} (${current.codigoCandidatura})`,
    estadoAnterior: current.status,
    novoEstado: 'Em Análise Documental (1ª Fase)',
    motivo: 'Reposição individual solicitada pelo gestor para nova apreciação do candidato',
    operador: operadorNome
  });

  return resetCandidate;
}

export const LOCAIS_DIRECCOES_PROVINCIAIS = {
  'Maputo Cidade': 'Direcção Geral do SERNIC - Av. Vladimir Lenine n.º 1234, Maputo',
  'Maputo Província': 'Delegação Provincial do SERNIC - Matola (Av. da União Africana)',
  'Gaza': 'Delegação Provincial do SERNIC - Xai-Xai (Bairro 3)',
  'Inhambane': 'Delegação Provincial do SERNIC - Inhambane Cidade',
  'Sofala': 'Delegação Provincial do SERNIC - Beira (Rua Correia de Brito)',
  'Manica': 'Delegação Provincial do SERNIC - Chimoio (Av. 25 de Setembro)',
  'Tete': 'Delegação Provincial do SERNIC - Tete Cidade',
  'Zambézia': 'Delegação Provincial do SERNIC - Quelimane',
  'Nampula': 'Delegação Provincial do SERNIC - Nampula Cidade (Av. do Trabalho)',
  'Cabo Delgado': 'Delegação Provincial do SERNIC - Pemba',
  'Niassa': 'Delegação Provincial do SERNIC - Lichinga'
};

// ========================================================
// JANELA REGULAMENTAR DO JÚRI (5 DIAS) E HOMOLOGAÇÃO FINAL
// ========================================================

/**
 * Calcula o estado da janela de 5 dias concedida ao Júri de Selecção para verificação/retificação.
 * Após os 5 dias ou após a Homologação Final do Administrador do Júri, o Júri fica bloqueado de efetuar alterações.
 */
export function getJanelaJuriInfo(candidato) {
  if (!candidato) {
    return { status: 'pendente', podeAlterarJuri: true, bloqueado: false, mensagem: 'Sem deliberação do Júri.' };
  }

  // 1. Caso o Administrador do Júri já tenha concedido a Homologação Final
  if (candidato.homologacaoFinalAdminJuri?.concluida || candidato.trancadoDefinitivo) {
    return {
      status: 'trancado_final',
      podeAlterarJuri: false,
      bloqueado: true,
      mensagem: 'Resultados homologados em definitivo pelo Administrador do Júri. Resultados blindados e inalteráveis.'
    };
  }

  // 2. Caso a candidatura ainda esteja no estado inicial (não deliberada pelo júri)
  const foiDeliberado = Boolean(
    candidato.juriHomologadoEm || 
    (candidato.status !== 'Em Análise Documental' && candidato.status !== 'Submetida' && candidato.status !== 'Em análise')
  );

  if (!foiDeliberado) {
    return {
      status: 'pendente',
      podeAlterarJuri: true,
      bloqueado: false,
      mensagem: 'Candidatura a aguardar deliberação inicial da Comissão de Júri.'
    };
  }

  // 3. Caso já tenha sido deliberada/homologada pelo Júri, computar a janela legal de 5 dias
  const dataHomologacao = candidato.juriHomologadoEm || candidato.deliberacaoJuri?.dataDeliberacao || candidato.dataSubmissao || new Date().toISOString();
  const tInicio = new Date(dataHomologacao).getTime();
  const CINCO_DIAS_MS = 5 * 24 * 60 * 60 * 1000;
  const tLimite = tInicio + CINCO_DIAS_MS;
  const agora = Date.now();
  const diffMs = tLimite - agora;

  if (diffMs > 0) {
    const diasRestantes = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const horasRestantes = Math.floor((diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    return {
      status: 'janela_aberta',
      podeAlterarJuri: true,
      bloqueado: false,
      diasRestantes,
      horasRestantes,
      limiteISO: new Date(tLimite).toISOString(),
      limiteFormatado: new Date(tLimite).toLocaleDateString('pt-MZ') + ' às ' + new Date(tLimite).toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
      mensagem: `Janela de verificação do Júri aberta: ${diasRestantes} dia(s) e ${horasRestantes} hora(s) restantes para conferência ou alteração.`
    };
  } else {
    return {
      status: 'prazo_expirado',
      podeAlterarJuri: false,
      bloqueado: true,
      limiteISO: new Date(tLimite).toISOString(),
      limiteFormatado: new Date(tLimite).toLocaleDateString('pt-MZ') + ' às ' + new Date(tLimite).toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
      mensagem: 'O prazo regulamentar de 5 dias para retificação pelo Júri expirou. O processo está trancado para a Comissão de Júri e aguarda a Homologação Final do Administrador do Júri.'
    };
  }
}

export function updateStoredCandidatura(codigo, updates, operador = 'Comissão de Júri SERNIC') {
  const list = getStoredCandidaturas();
  const index = list.findIndex(c => c.codigoCandidatura === codigo);
  if (index === -1) return null;

  const current = list[index];
  const nowStr = new Date().toISOString();
  const dateFormatted = new Date().toISOString().split('T')[0];

  const operadorNome = typeof operador === 'object' ? (operador.name || 'Presidente do Júri') : operador;
  const operadorCargo = typeof operador === 'object' ? (operador.cargo || 'Presidente do Júri de Seleção') : 'Presidente do Júri de Seleção';
  const operadorPerfil = typeof operador === 'object' ? (operador.perfil || operador.role || 'Gestor Autorizado') : 'Gestor Autorizado';
  const operadorRole = typeof operador === 'object' ? (operador.role || 'admin') : 'admin';

  const isJuriUser = operadorRole === 'juri' || operadorRole === 'usuario';
  const isAdminJuri = operadorRole === 'admin_juri';
  const isPrincipal = operadorRole === 'admin_principal';
  const isSuperAdmin = operadorRole === 'super_admin';
  const isPrincipalOrSuper = isPrincipal || isSuperAdmin || operadorRole === 'admin' || operadorRole === 'gestor';

  // Verificação estrita da Janela de 5 dias e Bloqueio Definitivo para Membros do Júri
  if (isJuriUser) {
    const janela = getJanelaJuriInfo(current);
    if (janela.bloqueado) {
      console.warn(`[Bloqueio Regulamentar] Tentativa de alteração recusada: ${janela.mensagem}`);
      return {
        ...current,
        bloqueadoRegulamentar: true,
        mensagemBloqueio: janela.mensagem
      };
    }
  }

  // Novo histórico
  const novoHistorico = [...(current.historico || [])];
  let novaEtapa = 'Decisão da Avaliação';
  let descEtapa = `Estado atualizado para: ${updates.status || current.status}.`;
  let novaFaseAtual = updates.faseAtual || current.faseAtual || 1;

  const isFem = detectCandidateGender(current) === 'Feminino';
  const finalStatus = updates.status || current.status;

  // Lógica das 4 Fases Regulamentares:
  if (finalStatus === 'Aprovado na Análise Documental' || finalStatus === 'Admitido na Análise Documental' || finalStatus === 'Admitida na Análise Documental') {
    novaEtapa = isFem ? '1ª Fase: Aprovada na Análise Documental' : '1ª Fase: Aprovado na Análise Documental';
    descEtapa = updates.parecer || 'Documentos aprovados em conformidade com o edital.';
    novaFaseAtual = 2; // Avança para a Fase 2 (Convocatória / Opção de Exame)
  } else if (finalStatus === 'Convocado para Teste Escrito' || finalStatus === 'Convocada para Teste Escrito') {
    novaEtapa = isFem ? '2ª Fase: Convocada para Teste Escrito' : '2ª Fase: Convocado para Teste Escrito';
    descEtapa = updates.parecer || `Convocação para teste escrito em ${updates.eventoLocal || 'Instalações SERNIC'} para ${updates.eventoData || 'data a definir'}.`;
    novaFaseAtual = 3; // Avança para a Fase 3 (Teste Escrito)
  } else if (finalStatus === 'Aprovado no Teste Escrito' || finalStatus === 'Aprovada no Teste Escrito') {
    novaEtapa = isFem ? '3ª Fase: Aprovada no Teste Escrito' : '3ª Fase: Aprovado no Teste Escrito';
    descEtapa = updates.parecer || `Aprovado com nota de ${updates.notaExameEscrito || updates.notaFinal || '14.0'} valores no teste escrito.`;
    novaFaseAtual = 4; // Avança para a Fase 4 (Entrevista Profissional)
  } else if (finalStatus === 'Reprovado no Teste Escrito' || finalStatus === 'Reprovada no Teste Escrito') {
    novaEtapa = isFem ? '3ª Fase: Reprovada no Teste Escrito' : '3ª Fase: Reprovado no Teste Escrito';
    descEtapa = updates.motivoExclusao || `Reprovação no teste escrito com ${updates.notaExameEscrito || '8.0'} valores (< 10.0 valores).`;
    novaFaseAtual = 3;
  } else if (finalStatus === 'Convocado para Entrevista Profissional' || finalStatus === 'Convocada para Entrevista Profissional' || finalStatus === 'Entrevista Profissional') {
    novaEtapa = isFem ? 'Convocada para Entrevista Profissional' : 'Convocado para Entrevista Profissional';
    descEtapa = updates.parecer || `Entrevista agendada em ${updates.eventoLocal || 'Instalações SERNIC'} para ${updates.eventoData || 'data a definir'}.`;
    novaFaseAtual = 4; // Fase 4
  } else if (finalStatus === 'Admitido' || finalStatus === 'Admitida' || finalStatus === 'Aprovada') {
    novaEtapa = isFem ? '4ª Fase: Candidata Admitida (Vaga Efetiva)' : '4ª Fase: Candidato Admitido (Vaga Efetiva)';
    descEtapa = `Aprovado na Entrevista com nota de ${updates.notaFinal || '18.0'} valores. Selecionado para provimento efetivo da vaga.`;
    novaFaseAtual = 4;
  } else if (finalStatus === 'Aprovado (Suplente)' || finalStatus === 'Aprovada (Suplente)') {
    novaEtapa = isFem ? '4ª Fase: Aprovada como Suplente (Reserva)' : '4ª Fase: Aprovado como Suplente (Reserva)';
    descEtapa = `Aprovado na Entrevista com nota de ${updates.notaFinal || '14.0'} valores. Integrado na lista de reserva / suplente.`;
    novaFaseAtual = 4;
  } else if (finalStatus === 'Excluído na Análise Documental' || finalStatus === 'Excluída na Análise Documental' || finalStatus === 'Reprovado na Análise Documental' || finalStatus === 'Reprovada na Análise Documental') {
    novaEtapa = isFem ? '1ª Fase: Reprovada na Análise Documental' : '1ª Fase: Reprovado na Análise Documental';
    descEtapa = updates.motivoExclusao || updates.parecer || 'Exclusão por inconformidade com os requisitos do Edital.';
    novaFaseAtual = 1;
  } else if (finalStatus === 'Excluído na Entrevista' || finalStatus === 'Excluída na Entrevista' || finalStatus === 'Reprovado na Entrevista' || finalStatus === 'Reprovada na Entrevista') {
    novaEtapa = isFem ? '4ª Fase: Reprovada na Entrevista Profissional' : '4ª Fase: Reprovado na Entrevista Profissional';
    descEtapa = updates.motivoExclusao || `Reprovado na entrevista com nota de ${updates.notaFinal || '8.0'} valores (< 10.0 valores).`;
    novaFaseAtual = 4;
  } else if (finalStatus === 'Excluído' || finalStatus === 'Excluída') {
    novaEtapa = isFem ? 'Candidata Excluída' : 'Candidatura Excluída';
    descEtapa = updates.motivoExclusao || updates.parecer || 'Não cumpre os requisitos do concurso.';
  } else if (finalStatus === 'Em Análise Documental' || finalStatus === 'Em análise') {
    novaEtapa = '1ª Fase: Análise de Documentos';
    descEtapa = 'Documentos a serem verificados.';
    novaFaseAtual = 1;
  }

  novoHistorico.push({
    data: dateFormatted,
    etapa: novaEtapa,
    descricao: descEtapa
  });

  // Regra de Homologação e Publicação:
  // Se for Júri (Perfil Usuário), NÃO publica nas contas dos candidatos. Fica pendente de homologação pelo Administrador Principal (DG-DGA) e Administrador do Júri.
  const homologadoPrincipal = (isPrincipalOrSuper || isAdminJuri) ? true : Boolean(current.homologadoPrincipal);
  const publicadoAoCandidato = (isPrincipalOrSuper || isAdminJuri) ? true : Boolean(current.publicadoAoCandidato);

  let parecerJuriPendente = current.parecerJuriPendente || null;
  if (isJuriUser) {
    parecerJuriPendente = {
      operador: operadorNome,
      cargo: operadorCargo,
      perfil: operadorPerfil,
      data: dateFormatted,
      statusProposto: finalStatus,
      faseAtualProposta: novaFaseAtual,
      parecer: updates.parecer || '',
      motivoExclusao: updates.motivoExclusao || null,
      notaExameEscrito: updates.notaExameEscrito || null,
      notaFinal: updates.notaFinal || null,
      eventoLocal: updates.eventoLocal || null,
      eventoData: updates.eventoData || null,
      haveraExameEscrito: updates.haveraExameEscrito || null
    };
  } else if (isPrincipalOrSuper || isAdminJuri) {
    parecerJuriPendente = null; // Homologado e concluído
  }

  const isAdmissao = (
    finalStatus.includes('Admitid') ||
    finalStatus === 'Entrevista Profissional' ||
    finalStatus.includes('Convocad') ||
    finalStatus.includes('Suplente')
  );

  let admitidoPorInfo = current.admitidoPor || null;
  if ((isPrincipalOrSuper || isAdminJuri) && isAdmissao) {
    admitidoPorInfo = updates.admitidoPor || {
      nome: operadorNome,
      cargo: operadorCargo,
      perfil: operadorPerfil,
      despacho: `DSP-HOM-DG-DGA-2026/${current.numeroCandidato || '00001'}`,
      dataHomologacao: new Date().toLocaleDateString('pt-MZ') + ' às ' + new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
      timestamp: nowStr
    };
  } else if (finalStatus.includes('Excluíd') || finalStatus.includes('Reprovad') || finalStatus === 'Em Análise Documental') {
    if (isPrincipalOrSuper || isAdminJuri) admitidoPorInfo = null;
  }

  // Gravar data em que o Júri deliberou (início da contagem de 5 dias)
  const juriHomologadoEm = current.juriHomologadoEm || (isJuriUser ? nowStr : (current.juriHomologadoEm || nowStr));

  const updatedCandidate = {
    ...current,
    ...updates,
    status: finalStatus,
    faseAtual: novaFaseAtual,
    historico: novoHistorico,
    admitidoPor: admitidoPorInfo,
    homologadoPrincipal,
    publicadoAoCandidato,
    parecerJuriPendente,
    juriHomologadoEm,
    deliberacaoJuri: {
      decisao: finalStatus,
      dataDeliberacao: nowStr,
      operador: operadorNome,
      motivoExclusao: updates.motivoExclusao || null,
      notaExameEscrito: updates.notaExameEscrito || current.deliberacaoJuri?.notaExameEscrito || null,
      notaFinal: updates.notaFinal || current.deliberacaoJuri?.notaFinal || null,
      parecer: updates.parecer || current.deliberacaoJuri?.parecer || '',
      homologadoPorPrincipal: isPrincipalOrSuper || isAdminJuri
    },
    detalhesFase: {
      ...current.detalhesFase,
      titulo: novaEtapa,
      dataEvento: updates.eventoData || current.detalhesFase?.dataEvento || 'Conforme Edital Publicado',
      local: updates.eventoLocal || current.detalhesFase?.local || 'Instalações do SERNIC',
      observacoes: updates.observacoes || current.detalhesFase?.observacoes || '',
      motivoExclusao: updates.motivoExclusao || current.detalhesFase?.motivoExclusao || null,
      mensagemComissao: updates.parecer || current.detalhesFase?.mensagemComissao || ''
    }
  };

  list[index] = updatedCandidate;
  saveStoredCandidaturas(list);

  // Registar na auditoria
  addStoredAuditoria({
    acao: isJuriUser ? 'Parecer do Júri Registado' : 'Homologação Oficial de Avaliação',
    candidato: `${current.nomeCompleto} (${current.codigoCandidatura})`,
    estadoAnterior: current.status,
    novoEstado: finalStatus,
    motivo: isJuriUser ? 'Parecer técnico submetido pelo Júri (Janela de 5 dias para retificação aberta)' : (updates.motivoExclusao || updates.parecer || `Decisão homologada (${finalStatus})`),
    operador: operadorNome
  });

  return updatedCandidate;
}

/**
 * Homologação Final pelo Administrador do Júri:
 * Após os membros do Júri (Usuários) terminarem e darem as suas homologações,
 * o Administrador do Júri concede a Homologação Final, blindando e trancando
 * permanentemente os resultados para evitar qualquer troca ou alteração.
 */
export function homologarFinalAdministradorJuri(codigo, operador = 'Administrador do Júri') {
  const list = getStoredCandidaturas();
  const index = list.findIndex(c => c.codigoCandidatura === codigo);
  if (index === -1) return null;
  const current = list[index];
  const operadorNome = typeof operador === 'object' ? (operador.name || 'Dr. Pascoal Manuel Machava') : operador;
  const operadorCargo = typeof operador === 'object' ? (operador.cargo || 'Administrador do Júri (Presidente da Comissão)') : 'Administrador do Júri';
  const nowStr = new Date().toISOString();

  const updated = {
    ...current,
    homologacaoFinalAdminJuri: {
      concluida: true,
      data: nowStr,
      dataExtenso: new Date().toLocaleDateString('pt-MZ') + ' às ' + new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
      operador: operadorNome,
      cargo: operadorCargo,
      despacho: `DSP-HOM-FINAL-JURI-2026/${current.numeroCandidato || '00001'}`
    },
    trancadoDefinitivo: true,
    homologadoPrincipal: true,
    publicadoAoCandidato: true,
    parecerJuriPendente: null,
    admitidoPor: {
      nome: operadorNome,
      cargo: operadorCargo,
      despacho: `DSP-HOM-FINAL-JURI-2026/${current.numeroCandidato || '00001'}`,
      dataHomologacao: new Date().toLocaleDateString('pt-MZ') + ' às ' + new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
      timestamp: nowStr
    }
  };

  list[index] = updated;
  saveStoredCandidaturas(list);

  addStoredAuditoria({
    acao: 'Homologação Final do Administrador do Júri (Resultados Trancados)',
    candidato: `${current.nomeCompleto} (${codigo})`,
    estadoAnterior: current.status,
    novoEstado: `${current.status} [HOMOLOGAÇÃO FINAL DEFINITIVA]`,
    motivo: 'Homologação Final concedida pelo Administrador do Júri. Resultados blindados e permanentemente inalteráveis.',
    operador: operadorNome
  });

  return updated;
}

/**
 * Homologação Final em Lote pelo Administrador do Júri de todas as candidaturas deliberadas.
 */
export function homologarFinalAdministradorJuriTodas(operador = 'Administrador do Júri') {
  const list = getStoredCandidaturas();
  const operadorNome = typeof operador === 'object' ? (operador.name || 'Dr. Pascoal Manuel Machava') : operador;
  const operadorCargo = typeof operador === 'object' ? (operador.cargo || 'Administrador do Júri (Presidente da Comissão)') : 'Administrador do Júri';
  const nowStr = new Date().toISOString();
  let count = 0;

  const updatedList = list.map(c => {
    if (!c.trancadoDefinitivo && c.status !== 'Em Análise Documental' && c.status !== 'Submetida') {
      count++;
      return {
        ...c,
        homologacaoFinalAdminJuri: {
          concluida: true,
          data: nowStr,
          dataExtenso: new Date().toLocaleDateString('pt-MZ') + ' às ' + new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
          operador: operadorNome,
          cargo: operadorCargo,
          despacho: `DSP-HOM-FINAL-JURI-2026/${c.numeroCandidato || '00001'}`
        },
        trancadoDefinitivo: true,
        homologadoPrincipal: true,
        publicadoAoCandidato: true,
        parecerJuriPendente: null,
        admitidoPor: {
          nome: operadorNome,
          cargo: operadorCargo,
          despacho: `DSP-HOM-FINAL-JURI-2026/${c.numeroCandidato || '00001'}`,
          dataHomologacao: new Date().toLocaleDateString('pt-MZ') + ' às ' + new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
          timestamp: nowStr
        }
      };
    }
    return c;
  });

  saveStoredCandidaturas(updatedList);
  addStoredAuditoria({
    acao: 'Homologação Final em Lote pelo Administrador do Júri',
    candidato: `${count} processo(s) deliberados pelo Júri`,
    estadoAnterior: 'Deliberados pelo Júri',
    novoEstado: 'Homologação Final Concluída e Trancada',
    motivo: 'Homologação Final em lote concluída pelo Administrador do Júri. Resultados blindados contra alterações.',
    operador: operadorNome
  });

  return count;
}

export function homologarEPublicarCandidatura(codigo, operador = 'Administrador Principal (DG-DGA)') {
  const list = getStoredCandidaturas();
  const index = list.findIndex(c => c.codigoCandidatura === codigo);
  if (index === -1) return null;
  const current = list[index];
  const operadorNome = typeof operador === 'object' ? (operador.name || 'Director Geral e Director Geral Adjunto (DG-DGA)') : operador;
  const operadorCargo = typeof operador === 'object' ? (operador.cargo || 'Director Geral e Director Geral Adjunto (DG-DGA)') : 'Administrador Principal (DG-DGA)';

  const nowStr = new Date().toISOString();
  const updated = {
    ...current,
    homologadoPrincipal: true,
    publicadoAoCandidato: true,
    parecerJuriPendente: null,
    admitidoPor: {
      nome: operadorNome,
      cargo: operadorCargo,
      despacho: `DSP-HOM-DG-DGA-2026/${current.numeroCandidato || '00001'}`,
      dataHomologacao: new Date().toLocaleDateString('pt-MZ') + ' às ' + new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
      timestamp: nowStr
    }
  };

  list[index] = updated;
  saveStoredCandidaturas(list);
  addStoredAuditoria({
    acao: 'Homologação e Publicação Oficial (DG-DGA)',
    candidato: `${current.nomeCompleto} (${codigo})`,
    estadoAnterior: 'Pendente de Homologação',
    novoEstado: current.status,
    motivo: 'Decisão homologada pelo Administrador Principal (DG-DGA) e disponibilizada para consulta na conta do candidato',
    operador: operadorNome
  });

  return updated;
}

export function homologarEPublicarTodasCandidaturas(operador = 'Administrador Principal (DG-DGA)') {
  const list = getStoredCandidaturas();
  const operadorNome = typeof operador === 'object' ? (operador.name || 'Director Geral e Director Geral Adjunto (DG-DGA)') : operador;
  const nowStr = new Date().toISOString();
  let count = 0;

  const updatedList = list.map(c => {
    if (!c.homologadoPrincipal && c.status !== 'Em Análise Documental' && c.status !== 'Submetida') {
      count++;
      return {
        ...c,
        homologadoPrincipal: true,
        publicadoAoCandidato: true,
        parecerJuriPendente: null,
        admitidoPor: {
          nome: operadorNome,
          cargo: 'Director Geral e Director Geral Adjunto (DG-DGA)',
          despacho: `DSP-HOM-DG-DGA-GERAL-2026/${c.numeroCandidato || '00001'}`,
          dataHomologacao: new Date().toLocaleDateString('pt-MZ') + ' às ' + new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
          timestamp: nowStr
        }
      };
    }
    return c;
  });

  saveStoredCandidaturas(updatedList);
  return count;
}

export function deleteStoredCandidatura(codigo, operador = 'Comissão de Júri SERNIC', options = {}) {
  const list = getStoredCandidaturas();
  const target = list.find(c => c.codigoCandidatura === codigo);
  if (!target) return false;

  // 1. Regista o código na lista de eliminados permanentes
  const deleted = getStoredDeletedCandidaturas();
  if (!deleted.includes(codigo)) {
    saveStoredDeletedCandidaturas([...deleted, codigo]);
  }

  // 2. Atualiza e persiste a lista de candidaturas ativas no localStorage
  const updatedList = list.filter(c => c.codigoCandidatura !== codigo);
  saveStoredCandidaturas(updatedList);

  // 3. Remove também das listas publicadas se constar
  try {
    const rawListas = localStorage.getItem(STORAGE_KEY_LISTAS);
    if (rawListas) {
      const parsedListas = JSON.parse(rawListas);
      if (Array.isArray(parsedListas)) {
        const cleanedListas = parsedListas.map(lista => ({
          ...lista,
          candidatos: Array.isArray(lista.candidatos) ? lista.candidatos.filter(cand => cand.codigoCandidatura !== codigo) : []
        }));
        saveStoredListasPublicadas(cleanedListas);
      }
    }
  } catch (e) {
    console.warn('Erro ao limpar listas publicadas após eliminação', e);
  }

  // 4. Notifica aplicação e ouvintes globais
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sernic-candidatura-eliminada', {
      detail: { codigo, alreadyDeleted: Boolean(options?.alreadyDeleted) }
    }));
  }

  // 5. Lavra no livro de auditoria institucional
  addStoredAuditoria({
    acao: 'Eliminação Permanente de Perfil de Candidato',
    candidato: `${target.nomeCompleto} (${codigo})`,
    estadoAnterior: target.status,
    novoEstado: 'Perfil Eliminado Permanentemente',
    motivo: 'Exclusão administrativa permanente efetuada pelo Perfil do Técnico',
    operador: operador
  });

  return true;
}

export function getStoredListasPublicadas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LISTAS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Erro ao ler listas publicadas', e);
  }
  try {
    localStorage.setItem(STORAGE_KEY_LISTAS, JSON.stringify(INITIAL_LISTAS_PUBLICADAS));
  } catch {}
  return INITIAL_LISTAS_PUBLICADAS;
}

export function saveStoredListasPublicadas(list) {
  try {
    localStorage.setItem(STORAGE_KEY_LISTAS, JSON.stringify(list));
  } catch (e) {
    console.warn('Erro ao salvar listas publicadas', e);
  }
  return list;
}

export function deleteStoredLista(id, operador = 'Presidente do Júri SERNIC') {
  const list = getStoredListasPublicadas();
  const target = list.find(l => l.id === id);
  if (!target) return false;

  const updatedList = list.filter(l => l.id !== id);
  saveStoredListasPublicadas(updatedList);

  addStoredAuditoria({
    acao: 'Revogação de Edital / Pauta Oficial',
    candidato: `${target.tituloLista} (${target.edital})`,
    estadoAnterior: 'Publicado',
    novoEstado: 'Revogado / Despublicado',
    motivo: `Retirada do edital de circulação pública`,
    operador: operador
  });

  return true;
}

export function getStoredAuditoria() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUDITORIA);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  
  const initialAuditoria = [
    {
      id: 'AUD-001',
      dataHora: '2026-10-21 17:30',
      operador: 'Dr. Alberto Chissano (Presidente do Júri)',
      acao: 'Avaliação de Candidato',
      candidato: 'Ângela Beatriz Cossa (SERNIC-2026-00789)',
      estadoAnterior: 'Convocada para provas',
      novoEstado: 'Aprovada',
      motivo: 'Aprovada com nota 17.8 valores pelo júri de cibersegurança'
    },
    {
      id: 'AUD-002',
      dataHora: '2026-10-21 16:00',
      operador: 'Dr. Alberto Chissano (Presidente do Júri)',
      acao: 'Avaliação de Candidato',
      candidato: 'Fátima Abdul Remane (SERNIC-2026-00311)',
      estadoAnterior: 'Convocada para provas',
      novoEstado: 'Aprovada',
      motivo: 'Classificada em 1º Lugar com nota 18.5 valores'
    },
    {
      id: 'AUD-003',
      dataHora: '2026-10-20 14:00',
      operador: 'Dr. Alberto Chissano (Presidente do Júri)',
      acao: 'Convocação para Exame',
      candidato: 'Salvador Paulo Mucavele (SERNIC-2026-00234)',
      estadoAnterior: 'Admitida',
      novoEstado: 'Convocada para provas',
      motivo: 'Convocado para prova prática no Hospital Provincial de Pemba'
    },
    {
      id: 'AUD-004',
      dataHora: '2026-10-18 10:00',
      operador: 'Dr. Alberto Chissano (Presidente do Júri)',
      acao: 'Publicação de Edital',
      candidato: 'Edital Geral n.º 01/2026',
      estadoAnterior: 'Rascunho',
      novoEstado: 'Publicado',
      motivo: 'Publicação oficial de candidatos admitidos na página inicial do portal'
    }
  ];

  try {
    localStorage.setItem(STORAGE_KEY_AUDITORIA, JSON.stringify(initialAuditoria));
  } catch {}
  return initialAuditoria;
}

export function addStoredAuditoria(entry) {
  const list = getStoredAuditoria();
  const now = new Date();
  const dateFormatted = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  
  const newEntry = {
    id: `AUD-${String(list.length + 1).padStart(3, '0')}`,
    dataHora: dateFormatted,
    ...entry
  };
  
  list.unshift(newEntry);
  try {
    localStorage.setItem(STORAGE_KEY_AUDITORIA, JSON.stringify(list));
  } catch {}
  return list;
}

// ========================================================
// MÓDULO DE DEFINIÇÕES: CURSOS, LOCAIS DE TESTE E PARÂMETROS
// ========================================================

const STORAGE_KEY_CURSOS = 'sernic_concurso_cursos_v1';
const STORAGE_KEY_LOCAIS = 'sernic_concurso_locais_v1';
const STORAGE_KEY_DEFINICOES = 'sernic_concurso_definicoes_v1';

export const INITIAL_CURSOS_ACEITES = [
  {
    id: 'CUR-01',
    nome: 'Direito e Ciências Criminais',
    grau: 'Licenciatura',
    carreira: 'Investigação Criminal e Instrução Processual',
    notaMinima: '14.0',
    status: 'Activo'
  },
  {
    id: 'CUR-02',
    nome: 'Ciências Policiais e Segurança Pública',
    grau: 'Licenciatura',
    carreira: 'Investigação Criminal e Instrução Processual',
    notaMinima: '14.0',
    status: 'Activo'
  },
  {
    id: 'CUR-03',
    nome: 'Criminologia e Psicologia Forense',
    grau: 'Licenciatura',
    carreira: 'Investigação Criminal e Instrução Processual',
    notaMinima: '15.0',
    status: 'Activo'
  },
  {
    id: 'CUR-04',
    nome: 'Engenharia Informática, Redes e Cibersegurança',
    grau: 'Licenciatura',
    carreira: 'Inteligência Digital e Cibercrime',
    notaMinima: '14.0',
    status: 'Activo'
  },
  {
    id: 'CUR-05',
    nome: 'Ciência da Computação e Telecomunicações',
    grau: 'Licenciatura',
    carreira: 'Inteligência Digital e Cibercrime',
    notaMinima: '14.0',
    status: 'Activo'
  },
  {
    id: 'CUR-06',
    nome: 'Química Industrial e Bioquímica',
    grau: 'Licenciatura',
    carreira: 'Polícia Científica (Laboratório Forense)',
    notaMinima: '14.0',
    status: 'Activo'
  },
  {
    id: 'CUR-07',
    nome: 'Física Forense e Mecânica Comparativa',
    grau: 'Licenciatura',
    carreira: 'Polícia Científica (Laboratório Forense)',
    notaMinima: '14.0',
    status: 'Activo'
  },
  {
    id: 'CUR-08',
    nome: 'Medicina Geral e Patologia Forense',
    grau: 'Licenciatura',
    carreira: 'Medicina Legal e Toxicologia Forense',
    notaMinima: '15.0',
    status: 'Activo'
  },
  {
    id: 'CUR-09',
    nome: 'Farmácia e Toxicologia Laboratorial',
    grau: 'Licenciatura',
    carreira: 'Medicina Legal e Toxicologia Forense',
    notaMinima: '14.0',
    status: 'Activo'
  },
  {
    id: 'CUR-10',
    nome: '12ª Classe do Sistema Nacional de Educação (SNE)',
    grau: 'Nível Médio',
    carreira: 'Corpo Técnico Operativo e Apoio',
    notaMinima: '12.0',
    status: 'Activo'
  }
];

export const INITIAL_LOCAIS_EXAME = [
  {
    id: 'LOC-01',
    nome: 'Academia de Ciências Policiais (ACIPOL)',
    provincia: 'Maputo Província',
    cidade: 'Michafutene',
    endereco: 'Bloco C e Pavilhão Desportivo Principal',
    capacidade: 650,
    tiposProva: ['Prova Escrita de Conhecimentos', 'Testes Psicotécnicos'],
    dataPrevista: '15 de Novembro de 2026 às 08h00',
    responsavel: 'Inspetor Chefe Manhique (+258 000 000 000)'
  },
  {
    id: 'LOC-02',
    nome: 'Escola Prática de Polícia (EPP) - Matalana',
    provincia: 'Maputo Província',
    cidade: 'Matalana',
    endereco: 'Pista de Obstáculos e Pista de Atletismo Militar',
    capacidade: 500,
    tiposProva: ['Provas de Aptidão Física e Robustez'],
    dataPrevista: '22 de Novembro de 2026 às 06h30',
    responsavel: 'Superintendente Tembe (+258 000 000 000)'
  },
  {
    id: 'LOC-03',
    nome: 'Laboratório Central de Criminalística (SERNIC)',
    provincia: 'Maputo Cidade',
    cidade: 'Maputo',
    endereco: 'Av. Vladimir Lenine, n.º 1234, 2º Andar',
    capacidade: 120,
    tiposProva: ['Prova Prática Laboratorial de Perícia', 'Cibersegurança'],
    dataPrevista: '18 de Novembro de 2026 às 09h00',
    responsavel: 'Perito Principal Dr. Langa (+258 000 000 000)'
  },
  {
    id: 'LOC-04',
    nome: 'Delegação Provincial do SERNIC de Sofala',
    provincia: 'Sofala',
    cidade: 'Beira',
    endereco: 'Av. das FPLM, n.º 450, Centro da Cidade',
    capacidade: 300,
    tiposProva: ['Prova Escrita de Conhecimentos', 'Inspecção Médica'],
    dataPrevista: '15 de Novembro de 2026 às 08h00',
    responsavel: 'Inspetor Regional Nhantumbo (+258 000 000 000)'
  },
  {
    id: 'LOC-05',
    nome: 'Delegação Provincial do SERNIC de Nampula',
    provincia: 'Nampula',
    cidade: 'Nampula',
    endereco: 'Rua de Moçambique, n.º 88',
    capacidade: 350,
    tiposProva: ['Prova Escrita de Conhecimentos', 'Testes Psicotécnicos'],
    dataPrevista: '15 de Novembro de 2026 às 08h00',
    responsavel: 'Inspetor Regional Remane (+258 000 000 000)'
  },
  {
    id: 'LOC-06',
    nome: 'Gabinete Médico-Legal do Hospital Provincial de Pemba',
    provincia: 'Cabo Delgado',
    cidade: 'Pemba',
    endereco: 'Hospital Provincial de Pemba, Pavilhão de Patologia',
    capacidade: 80,
    tiposProva: ['Inspecção Médica e Prova Toxicológica'],
    dataPrevista: '25 de Novembro de 2026 às 09h00',
    responsavel: 'Dr. Mucavele (+258 000 000 000)'
  }
];

export const INITIAL_DEFINICOES_SISTEMA = {
  tituloConcurso: 'Concurso Público Nacional de Ingresso no SERNIC 2026',
  codigoEdital: 'Aviso n.º 01/SERNIC-DG/DRH/2026',
  dataAbertura: '2026-10-01',
  dataEncerramento: '2026-11-30',
  idadeMinima: 18,
  idadeMaximaGeral: 35,
  idadeMaximaEspecialistas: 40,
  alturaMinimaHomem: '1.65',
  alturaMinimaMulher: '1.60',
  prazoRecursoDias: 5,
  notificacoesSmsAtivas: true,
  notificacoesEmailAtivas: true,
  temaPadrao: 'claro',
  corDestaque: '#c32026',
  opacidadeMarcaAgua: 'normal',
  idiomaPadrao: 'pt',
  fusoHorario: 'CAT (UTC+2) - Maputo'
};

export function getStoredCursos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CURSOS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  try {
    localStorage.setItem(STORAGE_KEY_CURSOS, JSON.stringify(INITIAL_CURSOS_ACEITES));
  } catch {}
  return INITIAL_CURSOS_ACEITES;
}

export function saveStoredCursos(list) {
  try {
    localStorage.setItem(STORAGE_KEY_CURSOS, JSON.stringify(list));
  } catch (e) {}
  return list;
}

export function getStoredLocais() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOCAIS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  try {
    localStorage.setItem(STORAGE_KEY_LOCAIS, JSON.stringify(INITIAL_LOCAIS_EXAME));
  } catch {}
  return INITIAL_LOCAIS_EXAME;
}

export function saveStoredLocais(list) {
  try {
    localStorage.setItem(STORAGE_KEY_LOCAIS, JSON.stringify(list));
  } catch (e) {}
  return list;
}

export function getStoredDefinicoes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DEFINICOES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.tituloConcurso) return parsed;
    }
  } catch (e) {}
  try {
    localStorage.setItem(STORAGE_KEY_DEFINICOES, JSON.stringify(INITIAL_DEFINICOES_SISTEMA));
  } catch {}
  return INITIAL_DEFINICOES_SISTEMA;
}

export function saveStoredDefinicoes(defs) {
  try {
    localStorage.setItem(STORAGE_KEY_DEFINICOES, JSON.stringify(defs));
  } catch (e) {}
  return defs;
}

// ========================================================
// GESTÃO DE PALETAS DE CORES & TEMAS (CRUD)
// ========================================================
export const INITIAL_PALETAS_CORES = [
  { id: 'PAL-01', nome: 'Vermelho SERNIC (Oficial)', cor: '#c32026', desc: 'Identidade Constitucional SERNIC', categoria: 'Oficial' },
  { id: 'PAL-02', nome: 'Dourado República', cor: '#c59b27', desc: 'Emblema & Brasão Nacional', categoria: 'Institucional' },
  { id: 'PAL-03', nome: 'Azul Marinho Forense', cor: '#1e3a8a', desc: 'Polícia Científica e Investigação', categoria: 'Forense' },
  { id: 'PAL-04', nome: 'Verde Moçambique', cor: '#059669', desc: 'Cores da Bandeira Nacional', categoria: 'Nacional' },
  { id: 'PAL-05', nome: 'Bordo Nobre', cor: '#881337', desc: 'Procuradoria-Geral da República', categoria: 'Justiça' },
  { id: 'PAL-06', nome: 'Grafite Tático', cor: '#334155', desc: 'Forças Especiais e Operações', categoria: 'Tático' },
  { id: 'PAL-07', nome: 'Púrpura Criminológica', cor: '#6b21a8', desc: 'Inteligência Forense Digital', categoria: 'Cibercrime' }
];

const STORAGE_KEY_PALETAS = 'sernic_paletas_cores_v1';

export function getStoredPaletasCores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PALETAS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  try {
    localStorage.setItem(STORAGE_KEY_PALETAS, JSON.stringify(INITIAL_PALETAS_CORES));
  } catch {}
  return INITIAL_PALETAS_CORES;
}

export function saveStoredPaletasCores(list) {
  try {
    localStorage.setItem(STORAGE_KEY_PALETAS, JSON.stringify(list));
  } catch (e) {}
  return list;
}

export function createStoredPaleta(paleta) {
  const current = getStoredPaletasCores();
  const nextNum = current.length + 1;
  const newPaleta = {
    id: paleta.id || `PAL-${String(nextNum).padStart(2, '0')}`,
    nome: paleta.nome || 'Nova Paleta de Cores',
    cor: paleta.cor || '#c32026',
    desc: paleta.desc || 'Paleta personalizada pelo utilizador',
    categoria: paleta.categoria || 'Personalizado'
  };
  const updated = [newPaleta, ...current];
  saveStoredPaletasCores(updated);
  return newPaleta;
}

export function updateStoredPaleta(id, updates) {
  const current = getStoredPaletasCores();
  const updated = current.map(p => p.id === id ? { ...p, ...updates } : p);
  saveStoredPaletasCores(updated);
  return updated.find(p => p.id === id);
}

export function deleteStoredPaleta(id) {
  const current = getStoredPaletasCores();
  const filtered = current.filter(p => p.id !== id);
  saveStoredPaletasCores(filtered);
  return filtered;
}

// ========================================================
// GESTÃO OFICIAL DE CARREIRAS DO SERNIC (CRUD & REGIMES)
// ========================================================

export const INITIAL_CARREIRAS = [
  {
    id: 'CAR-01',
    codigo: 'SERNIC-CAR-01',
    nome: 'Investigação Criminal e Instrução Processual',
    regime: 'Carreira de Regime Especial - SERNIC',
    ramo: 'Investigação Criminal e Instrução Processual Penal',
    grauMinimo: 'Licenciatura',
    enquadramentoTSU: 'Faixa TSU-14 a TSU-18 (+40% Risco e Disponibilidade)',
    vagas: 120,
    status: 'Activa',
    descricao: 'Execução de investigações penais complexas, inquirições, vigilâncias, cumprimento de mandados judiciais, detenções em flagrante delito e instrução de processos-crime.',
    cursosAceites: 'Direito, Ciências Policiais, Criminologia, Psicologia Forense',
    idadeMinima: 21,
    idadeMaxima: 35,
    requisitoFisico: 'Aptidão física e psíquica comprovada por junta médica; Altura mín. 1.65m (H) / 1.60m (M)',
    escalaTrabalho: 'Regime de Permanência e Turnos Operacionais 24/7'
  },
  {
    id: 'CAR-02',
    codigo: 'SERNIC-CAR-02',
    nome: 'Polícia Científica e Criminalística Forense',
    regime: 'Carreira Técnica Especial Forense',
    ramo: 'Laboratório Central de Criminalística',
    grauMinimo: 'Licenciatura',
    enquadramentoTSU: 'Faixa TSU-13 a TSU-17 (+35% Bónus de Peritagem)',
    vagas: 35,
    status: 'Activa',
    descricao: 'Levantamento de vestígios materiais em locais de crime, balística forense, identificação dactiloscópica, análises químicas, genéticas e elaboração de relatórios periciais oficiais.',
    cursosAceites: 'Física, Química, Engenharia Mecânica, Biologia Forense, Bioquímica',
    idadeMinima: 21,
    idadeMaxima: 38,
    requisitoFisico: 'Robustez física e acuidade visual para manuseio de microscopia e reagentes',
    escalaTrabalho: 'Regime Laboratorial e Equipas de Piquete de Cena de Crime'
  },
  {
    id: 'CAR-03',
    codigo: 'SERNIC-CAR-03',
    nome: 'Inteligência Digital e Combate ao Cibercrime',
    regime: 'Carreira Técnica Superior Especializada',
    ramo: 'Divisão de Ciberinteligência e Crimes Tecnológicos',
    grauMinimo: 'Licenciatura',
    enquadramentoTSU: 'Faixa TSU-14 a TSU-18 (+35% Subsídio Tecnológico Forense)',
    vagas: 45,
    status: 'Activa',
    descricao: 'Peritagem forense computacional e em dispositivos móveis, extração de provas eletrónicas, investigação de fraudes cibernéticas e combate ao terrorismo em meios digitais.',
    cursosAceites: 'Engenharia Informática, Ciência da Computação, Segurança de Redes, Telecomunicações',
    idadeMinima: 21,
    idadeMaxima: 40,
    requisitoFisico: 'Capacidade analítica avançada e resistência psicológica ao stress',
    escalaTrabalho: 'Plantão de Segurança da Informação e Investigação Digital 24/7'
  },
  {
    id: 'CAR-04',
    codigo: 'SERNIC-CAR-04',
    nome: 'Medicina Legal e Toxicologia Forense',
    regime: 'Carreira Especial de Saúde Forense',
    ramo: 'Departamento de Tanatologia e Toxicologia Forense',
    grauMinimo: 'Licenciatura',
    enquadramentoTSU: 'Faixa TSU-15 a TSU-19 (+45% Subsídio de Insalubridade e Risco)',
    vagas: 20,
    status: 'Activa',
    descricao: 'Exames de tanatologia forense (autópsias), exame de corpo de delito, análise de substâncias tóxicas, estupefacientes e perícias clínicas médico-legais.',
    cursosAceites: 'Medicina Geral, Ciências Farmacêuticas, Bioquímica Clínica, Toxicologia',
    idadeMinima: 23,
    idadeMaxima: 42,
    requisitoFisico: 'Resistência a ambientes insalubres e imunização epidemiológica obrigatória',
    escalaTrabalho: 'Regime de Piquete Médico-Legal e Intervenções de Urgência'
  },
  {
    id: 'CAR-05',
    codigo: 'SERNIC-CAR-05',
    nome: 'Corpo Técnico Operativo e Vigilância Policial',
    regime: 'Carreira de Apoio Policial',
    ramo: 'Apoio Operacional, Segurança e Logística Policial',
    grauMinimo: '12ª Classe / Nível Médio',
    enquadramentoTSU: 'Faixa TSU-07 a TSU-10 (+25% Subsídio de Turno Policial)',
    vagas: 80,
    status: 'Activa',
    descricao: 'Apoio logístico em operações no terreno, vigilância e segurança perimétrica, transporte de detidos e custódia segura de armamento e vestígios apreendidos.',
    cursosAceites: '12ª Classe do SNE Concluída, Ensino Técnico Profissional',
    idadeMinima: 18,
    idadeMaxima: 30,
    requisitoFisico: 'Robustez física plena, sem limitações motoras; Carta de condução válida',
    escalaTrabalho: 'Turnos Rotativos Policiais (12h/24h e 12h/48h)'
  },
  {
    id: 'CAR-06',
    codigo: 'SERNIC-CAR-06',
    nome: 'Operações Táticas e Intervenção de Alto Risco',
    regime: 'Carreira de Regime Especial - Intervenção Rápida',
    ramo: 'Grupo de Operações e Resgate Tático Especial',
    grauMinimo: '12ª Classe / Nível Médio',
    enquadramentoTSU: 'Faixa TSU-09 a TSU-13 (+45% Subsídio de Alto Risco Operacional)',
    vagas: 30,
    status: 'Activa',
    descricao: 'Cumprimento de mandados de captura em situações de extrema perigosidade, resgate de reféns, escolta tática de segurança e apoio armado a buscas de alto risco.',
    cursosAceites: '12ª Classe Concluída + Aptidão Física de Força Especial',
    idadeMinima: 20,
    idadeMaxima: 32,
    requisitoFisico: 'Condição atlética de elite, destreza tática e pontaria comprovada',
    escalaTrabalho: 'Regime de Prontidão Tática Imediata'
  }
];

const STORAGE_KEY_CARREIRAS = 'sernic_concurso_carreiras_v2';

export function getStoredCarreiras() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CARREIRAS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Erro ao ler carreiras do localStorage', e);
  }
  try {
    localStorage.setItem(STORAGE_KEY_CARREIRAS, JSON.stringify(INITIAL_CARREIRAS));
  } catch {}
  return INITIAL_CARREIRAS;
}

export function saveStoredCarreiras(list) {
  try {
    localStorage.setItem(STORAGE_KEY_CARREIRAS, JSON.stringify(list));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sernic-carreiras-updated', { detail: list }));
    }
  } catch (e) {
    console.warn('Erro ao salvar carreiras no localStorage', e);
  }
  return list;
}

export function createStoredCarreira(data, operador = 'Direcção de Recursos Humanos - SERNIC') {
  const current = getStoredCarreiras();
  const nextNum = current.length + 1;
  const newId = data.id || `CAR-${String(nextNum).padStart(2, '0')}`;
  const newCodigo = data.codigo || `SERNIC-CAR-${String(nextNum).padStart(2, '0')}`;

  const novaCarreira = {
    id: newId,
    codigo: newCodigo,
    nome: data.nome || 'Nova Carreira Oficial',
    regime: data.regime || 'Carreira de Regime Especial - SERNIC',
    ramo: data.ramo || 'Investigação Geral',
    grauMinimo: data.grauMinimo || 'Licenciatura',
    enquadramentoTSU: data.enquadramentoTSU || 'Tabela Salarial Única (TSU) + Risco',
    vagas: Number(data.vagas) || 10,
    status: data.status || 'Activa',
    descricao: data.descricao || 'Funções policiais e de investigação criminal nos termos estatutários.',
    cursosAceites: data.cursosAceites || 'Direito, Ciências Policiais, Criminologia',
    idadeMinima: Number(data.idadeMinima) || 21,
    idadeMaxima: Number(data.idadeMaxima) || 35,
    requisitoFisico: data.requisitoFisico || 'Robustez física comprovada por junta médica.',
    escalaTrabalho: data.escalaTrabalho || 'Regime de Turnos e Permanência'
  };

  const updated = [novaCarreira, ...current];
  saveStoredCarreiras(updated);

  addStoredAuditoria({
    acao: 'Registo de Nova Carreira Oficial',
    candidato: `${novaCarreira.nome} (${novaCarreira.codigo})`,
    estadoAnterior: 'Inexistente',
    novoEstado: novaCarreira.status,
    motivo: `Criação da carreira estatutária com ${novaCarreira.vagas} vagas fixadas`,
    operador: operador
  });

  return novaCarreira;
}

export function updateStoredCarreira(id, updates, operador = 'Direcção de Recursos Humanos - SERNIC') {
  const current = getStoredCarreiras();
  const index = current.findIndex(c => c.id === id);
  if (index === -1) return null;

  const anterior = current[index];
  const updatedCarreira = {
    ...anterior,
    ...updates,
    vagas: updates.vagas !== undefined ? Number(updates.vagas) : anterior.vagas,
    idadeMinima: updates.idadeMinima !== undefined ? Number(updates.idadeMinima) : anterior.idadeMinima,
    idadeMaxima: updates.idadeMaxima !== undefined ? Number(updates.idadeMaxima) : anterior.idadeMaxima
  };

  current[index] = updatedCarreira;
  saveStoredCarreiras(current);

  addStoredAuditoria({
    acao: 'Edição / Atualização de Carreira',
    candidato: `${updatedCarreira.nome} (${updatedCarreira.codigo})`,
    estadoAnterior: anterior.status,
    novoEstado: updatedCarreira.status,
    motivo: updates.motivoAudit || `Alteração dos requisitos, regime (${updatedCarreira.regime}) ou quotas (${updatedCarreira.vagas} vagas)`,
    operador: operador
  });

  return updatedCarreira;
}

export function deleteStoredCarreira(id, operador = 'Direcção de Recursos Humanos - SERNIC') {
  const current = getStoredCarreiras();
  const target = current.find(c => c.id === id);
  if (!target) return false;

  const filtered = current.filter(c => c.id !== id);
  saveStoredCarreiras(filtered);

  addStoredAuditoria({
    acao: 'Eliminação de Carreira Oficial',
    candidato: `${target.nome} (${target.codigo})`,
    estadoAnterior: target.status,
    novoEstado: 'Eliminado',
    motivo: `Remoção da carreira do quadro oficial do concurso`,
    operador: operador
  });

  return true;
}

// ========================================================
// GESTÃO HUMANIZADA DE PERFIS DE ACESSO & ACESSIBILIDADE
// ========================================================

export const INITIAL_PERFIS_EQUIPA = [
  {
    id: 'PRF-01',
    nome: 'Director Geral e Director Geral Adjunto (DG-DGA)',
    cargo: 'Administrador Principal (DG-DGA)',
    departamento: 'Direcção Geral do SERNIC',
    email: 'dg.dga@sernic.gov.mz',
    telefone: '+258 21 320 000',
    tipoPerfil: 'Administrador Principal (DG-DGA)',
    descricaoPerfil: 'Instância máxima de tutela, superintendência geral e homologação de editais do concurso.',
    estado: 'Activo',
    avatarCor: '#c32026',
    permissoes: {
      visualizarCandidatos: true,
      deliberarFase1: true,
      homologarFinal: true,
      gerirVagasCarreiras: true,
      publicarPautas: true,
      consultarAuditoria: true,
      gerirPerfisAcessos: true,
      reiniciarConcurso: true
    },
    notaHumanizada: 'Direcção máxima responsável pela supervisão e homologação do concurso público nacional.'
  },
  {
    id: 'PRF-02',
    nome: 'Dr. Pascoal Manuel Machava',
    cargo: 'Administrador do Júri (Presidente da Comissão de Selecção)',
    departamento: 'Comissão Central do Concurso - DRH',
    email: 'admin.juri@sernic.gov.mz',
    telefone: '+258 84 310 9980',
    tipoPerfil: 'Administrador do Júri',
    descricaoPerfil: 'Homologação final definitiva e trancamento dos resultados deliberados pelos membros do júri.',
    estado: 'Activo',
    avatarCor: '#b45309',
    permissoes: {
      visualizarCandidatos: true,
      deliberarFase1: true,
      homologarFinal: true,
      gerirVagasCarreiras: true,
      publicarPautas: true,
      consultarAuditoria: true,
      gerirPerfisAcessos: false,
      reiniciarConcurso: false
    },
    notaHumanizada: 'Responsável pela homologação final e blindagem irrevogável dos resultados dos júris.'
  },
  {
    id: 'PRF-03',
    nome: 'Dr. Alberto Chissano',
    cargo: 'Usuário (Membro da Comissão de Júri de Selecção)',
    departamento: 'Comissão Central do Concurso - DRH',
    email: 'juri@sernic.gov.mz',
    telefone: '+258 84 100 8899',
    tipoPerfil: 'Usuário (Júri de Selecção)',
    descricaoPerfil: 'Avaliação dos candidatos com prazo regulamentar de 5 dias para retificação.',
    estado: 'Activo',
    avatarCor: '#0f2042',
    permissoes: {
      visualizarCandidatos: true,
      deliberarFase1: true,
      homologarFinal: false,
      gerirVagasCarreiras: false,
      publicarPautas: false,
      consultarAuditoria: true,
      gerirPerfisAcessos: false,
      reiniciarConcurso: false
    },
    notaHumanizada: 'Membro avaliador do Júri com tolerância de 5 dias para verificação de deliberações.'
  },
  {
    id: 'PRF-04',
    nome: 'Dra. Sofia Mucavele',
    cargo: 'Perita Médica da Junta de Saúde',
    departamento: 'Serviço Médico-Legal & Inspecções',
    email: 'sofia.mucavele@sernic.gov.mz',
    telefone: '+258 84 889 0011',
    tipoPerfil: 'Avaliadora Médica & Saúde',
    descricaoPerfil: 'Conferência de atestados médicos, junta médica e robustez física exigida.',
    estado: 'Activo',
    avatarCor: '#15803d',
    permissoes: {
      visualizarCandidatos: true,
      deliberarFase1: false,
      homologarFinal: false,
      gerirVagasCarreiras: false,
      publicarPautas: false,
      consultarAuditoria: true,
      gerirPerfisAcessos: false,
      reiniciarConcurso: false
    },
    notaHumanizada: 'Garante o acolhimento digno e seguro nas inspecções médicas aos candidatos.'
  },
  {
    id: 'PRF-05',
    nome: 'Dr. Paulo Zandamela',
    cargo: 'Auditor da Inspecção Geral',
    departamento: 'Inspecção do Ministério do Interior',
    email: 'paulo.zandamela@mint.gov.mz',
    telefone: '+258 84 100 7766',
    tipoPerfil: 'Auditor de Conformidade',
    descricaoPerfil: 'Fiscalização de conformidade regulamentar, integridade do processo e livro de atas.',
    estado: 'Activo',
    avatarCor: '#c59b27',
    permissoes: {
      visualizarCandidatos: true,
      deliberarFase1: false,
      homologarFinal: false,
      gerirVagasCarreiras: false,
      publicarPautas: false,
      consultarAuditoria: true,
      gerirPerfisAcessos: false,
      reiniciarConcurso: false
    },
    notaHumanizada: 'Acompanhamento independente para assegurar lisura e equidade institucional.'
  }
];

export const INITIAL_ACESSIBILIDADE = {
  tamanhoTexto: 'normal', // 'normal' | 'confortavel' | 'amplo'
  altoContraste: false,
  modoSimplificado: false, // Linguagem visual sem poluição, passos simplificados
  sonsFeedback: true, // Alertas e confirmações em áudio
  animacoesReduzidas: false,
  leituraFacilitada: true,
  focoTecladoDestacado: true
};

const STORAGE_KEY_PERFIS = 'sernic_concurso_perfis_v1';
const STORAGE_KEY_ACESSIBILIDADE = 'sernic_concurso_acessibilidade_v1';

export function getStoredPerfis() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PERFIS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Erro ao ler perfis do localStorage', e);
  }
  try {
    localStorage.setItem(STORAGE_KEY_PERFIS, JSON.stringify(INITIAL_PERFIS_EQUIPA));
  } catch {}
  return INITIAL_PERFIS_EQUIPA;
}

export function saveStoredPerfis(list) {
  try {
    localStorage.setItem(STORAGE_KEY_PERFIS, JSON.stringify(list));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sernic-perfis-updated', { detail: list }));
    }
  } catch (e) {
    console.warn('Erro ao salvar perfis no localStorage', e);
  }
  return list;
}

export function createStoredPerfil(data, operador = 'Dr. Alberto Chissano') {
  const current = getStoredPerfis();
  const nextNum = current.length + 1;
  const newId = data.id || `PRF-${String(nextNum).padStart(2, '0')}`;

  const novoPerfil = {
    id: newId,
    nome: data.nome || 'Novo Membro da Equipa',
    cargo: data.cargo || 'Técnico de Apoio ao Concurso',
    departamento: data.departamento || 'Comissão de Seleção SERNIC',
    email: data.email || 'utilizador@sernic.gov.mz',
    telefone: data.telefone || '+258 84 000 0000',
    tipoPerfil: data.tipoPerfil || 'Gestor de Triagem Documental',
    descricaoPerfil: data.descricaoPerfil || 'Responsável designado para tarefas do concurso.',
    estado: data.estado || 'Activo',
    avatarCor: data.avatarCor || '#0f2042',
    permissoes: data.permissoes || {
      visualizarCandidatos: true,
      deliberarFase1: true,
      homologarFinal: false,
      gerirVagasCarreiras: false,
      publicarPautas: false,
      consultarAuditoria: true,
      gerirPerfisAcessos: false,
      reiniciarConcurso: false
    },
    notaHumanizada: data.notaHumanizada || 'Colaborador integrante da equipa de recrutamento.'
  };

  const updated = [...current, novoPerfil];
  saveStoredPerfis(updated);

  addStoredAuditoria({
    acao: 'Criação de Perfil de Utilizador',
    candidato: `${novoPerfil.nome} (${novoPerfil.cargo})`,
    estadoAnterior: 'Inexistente',
    novoEstado: novoPerfil.estado,
    motivo: `Atribuição do perfil "${novoPerfil.tipoPerfil}" com permissões personalizadas`,
    operador: operador
  });

  return novoPerfil;
}

export function updateStoredPerfil(id, updates, operador = 'Dr. Alberto Chissano') {
  const current = getStoredPerfis();
  const index = current.findIndex(p => p.id === id);
  if (index === -1) return null;

  const anterior = current[index];
  const updatedPerfil = {
    ...anterior,
    ...updates,
    permissoes: {
      ...anterior.permissoes,
      ...(updates.permissoes || {})
    }
  };

  current[index] = updatedPerfil;
  saveStoredPerfis(current);

  addStoredAuditoria({
    acao: 'Atualização de Perfil / Permissões',
    candidato: `${updatedPerfil.nome} (${updatedPerfil.cargo})`,
    estadoAnterior: anterior.estado,
    novoEstado: updatedPerfil.estado,
    motivo: updates.motivoAudit || `Atualização de permissões e dados de acesso (${updatedPerfil.tipoPerfil})`,
    operador: operador
  });

  return updatedPerfil;
}

export function deleteStoredPerfil(id, operador = 'Dr. Alberto Chissano') {
  const current = getStoredPerfis();
  const target = current.find(p => p.id === id);
  if (!target) return false;

  const filtered = current.filter(p => p.id !== id);
  saveStoredPerfis(filtered);

  addStoredAuditoria({
    acao: 'Remoção de Perfil de Utilizador',
    candidato: `${target.nome} (${target.cargo})`,
    estadoAnterior: target.estado,
    novoEstado: 'Removido',
    motivo: `Revogação de acesso ao portal do gestor`,
    operador: operador
  });

  return true;
}

export function getStoredAcessibilidade() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ACESSIBILIDADE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return { ...INITIAL_ACESSIBILIDADE, ...parsed };
    }
  } catch (e) {}
  try {
    localStorage.setItem(STORAGE_KEY_ACESSIBILIDADE, JSON.stringify(INITIAL_ACESSIBILIDADE));
  } catch {}
  return INITIAL_ACESSIBILIDADE;
}

export function saveStoredAcessibilidade(settings) {
  try {
    localStorage.setItem(STORAGE_KEY_ACESSIBILIDADE, JSON.stringify(settings));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sernic-acessibilidade-updated', { detail: settings }));
      
      // Aplicar classes no documentElement e body para efeito imediato
      if (document.documentElement) {
        document.documentElement.setAttribute('data-tamanho-texto', settings.tamanhoTexto || 'normal');
        if (settings.altoContraste) {
          document.documentElement.classList.add('portal-alto-contraste');
        } else {
          document.documentElement.classList.remove('portal-alto-contraste');
        }
        if (settings.modoSimplificado) {
          document.documentElement.classList.add('portal-modo-simplificado');
        } else {
          document.documentElement.classList.remove('portal-modo-simplificado');
        }
      }
    }
  } catch (e) {}
  return settings;
}



