// Tipos base do domínio do MVP

export type NivelSuporte = 'Nível 1' | 'Nível 2' | 'Nível 3'
export type EvolucaoStatus = 'positiva' | 'estavel' | 'atencao'
export type PEIStatus = 'rascunho' | 'em_revisao' | 'aprovado'
export type MetaStatus = 'pendente' | 'em_andamento' | 'concluida'

export interface Aluno {
  id: string
  nome: string
  dataNascimento: string
  idade: number
  diagnostico: string
  nivelSuporte: NivelSuporte
  responsaveis: string[]
  profissionais: string[]
  dataInicio: string
  status: 'ativo' | 'inativo'
  foto?: string
  ultimaAvaliacao?: string
  evolucao?: EvolucaoStatus
}

export interface Profissional {
  id: string
  nome: string
  especialidade: string
  email: string
  foto?: string
}

export interface DominiosAvaliacaoValues {
  comunicacao: number
  interacaoSocial: number
  comportamento: number
  autonomia: number
  coordenacaoMotora: number
  atencaoConcentracao: number
  aprendizagemCognicao: number
}

export type DominioKey = keyof DominiosAvaliacaoValues

export interface Avaliacao {
  id: string
  alunoId: string
  profissionalId: string
  nome: string
  descricao: string
  data: string
  dominios: DominiosAvaliacaoValues
  observacoes: string
  recomendacaoFamilia: string
}

export interface MetaCurtoPrazo {
  meta: string
  prazo: string
  status: MetaStatus
}

export interface PEIVersionSnapshot {
  versao: number
  status: PEIStatus
  data: string
  resumo: string
  conteudo: {
    areasPrioritarias: string[]
    objetivosGerais: string[]
    metasCurtoPrazo: MetaCurtoPrazo[]
    estrategias: string[]
    indicadores: string[]
    recomendacoesFamilia: string[]
    observacoesGerais?: string
  }
}

export interface PEI {
  id: string
  alunoId: string
  versao: number
  status: PEIStatus
  dataGeracao: string
  dataAprovacao?: string
  areasPrioritarias: string[]
  objetivosGerais: string[]
  metasCurtoPrazo: MetaCurtoPrazo[]
  estrategias: string[]
  indicadores: string[]
  recomendacoesFamilia: string[]
  observacoesGerais?: string
  historicoVersoes?: PEIVersionSnapshot[]
}

// Dados mockados iniciais
export const profissionais: Profissional[] = [
  { id: '1', nome: 'Dra. Ana Beatriz', especialidade: 'Psicóloga', email: 'ana.beatriz@exemplo.com' },
  { id: '2', nome: 'Dr. Carlos Eduardo', especialidade: 'Fonoaudiólogo', email: 'carlos.eduardo@exemplo.com' },
  { id: '3', nome: 'Fernanda Lima', especialidade: 'Terapeuta Ocupacional', email: 'fernanda.lima@exemplo.com' },
  { id: '4', nome: 'Juliana Santos', especialidade: 'Psicopedagoga', email: 'juliana.santos@exemplo.com' },
  { id: '5', nome: 'Dr. Roberto Silva', especialidade: 'Neuropediatra', email: 'roberto.silva@exemplo.com' },
]

export const alunos: Aluno[] = [
  {
    id: '1',
    nome: 'Lucas Mendes',
    dataNascimento: '2018-03-15',
    idade: 8,
    diagnostico: 'TEA - Transtorno do Espectro Autista',
    nivelSuporte: 'Nível 1',
    responsaveis: ['Maria Mendes (mãe)', 'João Mendes (pai)'],
    profissionais: ['1', '2', '3'],
    dataInicio: '2023-02-10',
    status: 'ativo',
    ultimaAvaliacao: '2024-03-20',
    evolucao: 'positiva',
  },
  {
    id: '2',
    nome: 'Sofia Oliveira',
    dataNascimento: '2016-07-22',
    idade: 9,
    diagnostico: 'TEA - Transtorno do Espectro Autista com TDAH',
    nivelSuporte: 'Nível 2',
    responsaveis: ['Carla Oliveira (mãe)'],
    profissionais: ['1', '4', '5'],
    dataInicio: '2022-08-15',
    status: 'ativo',
    ultimaAvaliacao: '2024-03-18',
    evolucao: 'estavel',
  },
  {
    id: '3',
    nome: 'Miguel Santos',
    dataNascimento: '2019-11-08',
    idade: 6,
    diagnostico: 'TEA - Transtorno do Espectro Autista',
    nivelSuporte: 'Nível 3',
    responsaveis: ['Patricia Santos (mãe)', 'André Santos (pai)'],
    profissionais: ['1', '2', '3', '5'],
    dataInicio: '2024-01-05',
    status: 'ativo',
    ultimaAvaliacao: '2024-03-15',
    evolucao: 'atencao',
  },
  {
    id: '4',
    nome: 'Helena Costa',
    dataNascimento: '2017-05-30',
    idade: 8,
    diagnostico: 'TEA - Transtorno do Espectro Autista',
    nivelSuporte: 'Nível 1',
    responsaveis: ['Marcos Costa (pai)', 'Luciana Costa (mãe)'],
    profissionais: ['2', '4'],
    dataInicio: '2023-06-20',
    status: 'ativo',
    ultimaAvaliacao: '2024-03-10',
    evolucao: 'positiva',
  },
  {
    id: '5',
    nome: 'Arthur Ferreira',
    dataNascimento: '2015-09-12',
    idade: 10,
    diagnostico: 'TEA - Transtorno do Espectro Autista',
    nivelSuporte: 'Nível 2',
    responsaveis: ['Ricardo Ferreira (pai)'],
    profissionais: ['1', '3', '4'],
    dataInicio: '2021-03-08',
    status: 'ativo',
    ultimaAvaliacao: '2024-02-28',
    evolucao: 'positiva',
  },
  {
    id: '6',
    nome: 'Valentina Almeida',
    dataNascimento: '2018-12-03',
    idade: 7,
    diagnostico: 'TEA - Transtorno do Espectro Autista com dificuldades sensoriais',
    nivelSuporte: 'Nível 2',
    responsaveis: ['Camila Almeida (mãe)', 'Bruno Almeida (pai)'],
    profissionais: ['1', '2', '5'],
    dataInicio: '2023-09-01',
    status: 'ativo',
    ultimaAvaliacao: '2024-03-05',
    evolucao: 'estavel',
  },
]

export const avaliacoes: Avaliacao[] = [
  {
    id: '1',
    alunoId: '1',
    profissionalId: '1',
    nome: 'Avaliação psicológica trimestral',
    descricao: 'Revisão clínica do trimestre com foco em comunicação funcional, interação social e autorregulação.',
    data: '2024-03-20',
    dominios: {
      comunicacao: 4,
      interacaoSocial: 3,
      comportamento: 4,
      autonomia: 4,
      coordenacaoMotora: 5,
      atencaoConcentracao: 3,
      aprendizagemCognicao: 4,
    },
    observacoes:
      'Lucas demonstrou excelente progresso na comunicação verbal. Consegue expressar necessidades com clareza e mantém contato visual por períodos mais longos. Recomenda-se continuar com as atividades de interação social em grupo.',
    recomendacaoFamilia:
      'Manter rotina diária com momentos curtos de conversa guiada, incentivar pedidos verbais espontâneos e registrar situações em que Lucas inicia interação sem ajuda.',
  },
  {
    id: '2',
    alunoId: '1',
    profissionalId: '2',
    nome: 'Avaliação fonoaudiológica de acompanhamento',
    descricao: 'Registro voltado à evolução da linguagem receptiva e expressiva em ambiente terapêutico.',
    data: '2024-02-15',
    dominios: {
      comunicacao: 3,
      interacaoSocial: 3,
      comportamento: 4,
      autonomia: 3,
      coordenacaoMotora: 4,
      atencaoConcentracao: 3,
      aprendizagemCognicao: 4,
    },
    observacoes:
      'Progresso consistente na articulação de palavras. A fluência verbal melhorou significativamente desde a última avaliação.',
    recomendacaoFamilia:
      'Reforçar a nomeação de objetos e ações em casa, oferecendo tempo de resposta e evitando completar imediatamente as frases da criança.',
  },
  {
    id: '3',
    alunoId: '1',
    profissionalId: '1',
    nome: 'Avaliação inicial do trimestre',
    descricao: 'Levantamento de linha de base para planejamento do período letivo e terapêutico.',
    data: '2024-01-10',
    dominios: {
      comunicacao: 3,
      interacaoSocial: 2,
      comportamento: 3,
      autonomia: 3,
      coordenacaoMotora: 4,
      atencaoConcentracao: 2,
      aprendizagemCognicao: 3,
    },
    observacoes:
      'Início do trimestre. Lucas apresenta boa disposição para as atividades. Precisa de mais estímulo na área de interação social.',
    recomendacaoFamilia:
      'Promover brincadeiras estruturadas em dupla, com turnos curtos e combinados simples, para estimular trocas sociais em ambiente seguro.',
  },
  {
    id: '4',
    alunoId: '2',
    profissionalId: '1',
    nome: 'Avaliação interdisciplinar de rotina',
    descricao: 'Acompanhamento clínico com ênfase em atenção, participação e adaptação de estratégias.',
    data: '2024-03-18',
    dominios: {
      comunicacao: 3,
      interacaoSocial: 3,
      comportamento: 3,
      autonomia: 3,
      coordenacaoMotora: 4,
      atencaoConcentracao: 2,
      aprendizagemCognicao: 4,
    },
    observacoes:
      'Sofia mantém desempenho estável. A atenção continua sendo um ponto de trabalho devido ao TDAH. Sugere-se ajustes nas estratégias de concentração.',
    recomendacaoFamilia:
      'Organizar tarefas em blocos curtos, usar apoio visual para começo, meio e fim da atividade e reduzir estímulos concorrentes durante estudos e rotina.',
  },
  {
    id: '5',
    alunoId: '3',
    profissionalId: '5',
    nome: 'Avaliação neuropediátrica de acompanhamento',
    descricao: 'Monitoramento do quadro global, episódios de sobrecarga sensorial e resposta ao plano atual.',
    data: '2024-03-15',
    dominios: {
      comunicacao: 2,
      interacaoSocial: 2,
      comportamento: 2,
      autonomia: 2,
      coordenacaoMotora: 3,
      atencaoConcentracao: 2,
      aprendizagemCognicao: 2,
    },
    observacoes:
      'Miguel está em fase de adaptação ao programa. Requer atenção especial e acompanhamento mais frequente. Apresentou alguns episódios de sobrecarga sensorial que precisam ser monitorados.',
    recomendacaoFamilia:
      'Antecipar mudanças de rotina com apoio visual, observar sinais prévios de desconforto sensorial e disponibilizar objeto ou espaço de regulação já conhecido por Miguel.',
  },
  {
    id: '6',
    alunoId: '4',
    profissionalId: '2',
    nome: 'Avaliação integrada de desempenho',
    descricao: 'Síntese da evolução funcional com destaque para comunicação, atenção e aprendizagem.',
    data: '2024-03-10',
    dominios: {
      comunicacao: 4,
      interacaoSocial: 4,
      comportamento: 5,
      autonomia: 4,
      coordenacaoMotora: 4,
      atencaoConcentracao: 4,
      aprendizagemCognicao: 5,
    },
    observacoes:
      'Helena apresenta excelente evolução em todas as áreas. Demonstra grande capacidade de adaptação e aprendizado. Pode-se considerar redução gradual da frequência de sessões.',
    recomendacaoFamilia:
      'Manter desafios graduais de autonomia em casa, como pequenas responsabilidades diárias, e continuar reforçando verbalmente comportamentos independentes.',
  },
  {
    id: '7',
    alunoId: '5',
    profissionalId: '3',
    nome: 'Avaliação ocupacional de grupo',
    descricao: 'Observação do desempenho em atividades coletivas, autonomia e interação com os pares.',
    data: '2024-02-28',
    dominios: {
      comunicacao: 3,
      interacaoSocial: 4,
      comportamento: 4,
      autonomia: 4,
      coordenacaoMotora: 3,
      atencaoConcentracao: 3,
      aprendizagemCognicao: 4,
    },
    observacoes:
      'Arthur evoluiu significativamente na interação social. Participa ativamente de atividades em grupo e demonstra empatia com colegas.',
    recomendacaoFamilia:
      'Estimular encontros breves com colegas ou familiares próximos, com atividades colaborativas e mediação mínima para consolidar iniciativas sociais.',
  },
]

export const peis: PEI[] = [
  {
    id: '1',
    alunoId: '1',
    versao: 2,
    status: 'aprovado',
    dataGeracao: '2024-02-01',
    dataAprovacao: '2024-02-15',
    areasPrioritarias: ['Comunicação Social', 'Interação com Pares', 'Regulação Emocional'],
    objetivosGerais: [
      'Desenvolver habilidades de comunicação funcional',
      'Ampliar repertório de interação social',
      'Melhorar autorregulação emocional',
    ],
    metasCurtoPrazo: [
      { meta: 'Iniciar conversas com colegas de forma espontânea', prazo: '3 meses', status: 'em_andamento' },
      { meta: 'Utilizar frases completas para expressar necessidades', prazo: '2 meses', status: 'concluida' },
      { meta: 'Identificar e nomear emoções básicas', prazo: '4 meses', status: 'em_andamento' },
      { meta: 'Participar de atividades em grupo por 15 minutos', prazo: '3 meses', status: 'concluida' },
    ],
    estrategias: [
      'Uso de histórias sociais para ensinar habilidades de comunicação',
      'Jogos cooperativos para promover interação com pares',
      'Técnicas de respiração e mindfulness para regulação emocional',
      'Reforço positivo para comportamentos desejados',
    ],
    indicadores: [
      'Número de iniciativas de comunicação por sessão',
      'Duração das interações sociais',
      'Frequência de identificação correta de emoções',
      'Tempo de participação em atividades grupais',
    ],
    recomendacoesFamilia: [
      'Manter momentos diários de conversa guiada com perguntas simples e tempo de resposta.',
      'Promover brincadeiras cooperativas curtas para estimular turnos e contato social.',
      'Registrar situações de comunicação espontânea para alinhamento com a equipe.',
    ],
    observacoesGerais:
      'Plano aprovado e em execução. Recomenda-se revisão multidisciplinar ao final do trimestre.',
    historicoVersoes: [
      {
        versao: 1,
        status: 'em_revisao',
        data: '2024-02-01',
        resumo: 'Primeira versão baseada nas avaliações iniciais do trimestre.',
        conteudo: {
          areasPrioritarias: ['Comunicação Social', 'Interação com Pares'],
          objetivosGerais: [
            'Desenvolver habilidades de comunicação funcional',
            'Ampliar repertório de interação social',
          ],
          metasCurtoPrazo: [
            { meta: 'Iniciar conversas com colegas de forma espontânea', prazo: '3 meses', status: 'pendente' },
            { meta: 'Utilizar frases completas para expressar necessidades', prazo: '2 meses', status: 'em_andamento' },
          ],
          estrategias: [
            'Uso de histórias sociais para ensinar habilidades de comunicação',
            'Jogos cooperativos para promover interação com pares',
          ],
          indicadores: [
            'Número de iniciativas de comunicação por sessão',
            'Duração das interações sociais',
          ],
          recomendacoesFamilia: [
            'Usar combinados visuais para início e término de brincadeiras.',
            'Estimular pedidos verbais em rotinas simples do dia a dia.',
          ],
          observacoesGerais: 'Versão inicial para discussão em reunião clínica.',
        },
      },
    ],
  },
  {
    id: '2',
    alunoId: '3',
    versao: 1,
    status: 'em_revisao',
    dataGeracao: '2024-03-10',
    areasPrioritarias: ['Comunicação Básica', 'Regulação Sensorial', 'Autonomia Básica', 'Comportamento Adaptativo'],
    objetivosGerais: [
      'Estabelecer formas alternativas de comunicação',
      'Desenvolver tolerância a estímulos sensoriais',
      'Adquirir habilidades básicas de autocuidado',
      'Reduzir comportamentos de autoestimulação prejudiciais',
    ],
    metasCurtoPrazo: [
      { meta: 'Utilizar cartões de comunicação para 5 necessidades básicas', prazo: '2 meses', status: 'em_andamento' },
      { meta: 'Tolerar ambiente com estímulos moderados por 10 minutos', prazo: '3 meses', status: 'pendente' },
      { meta: 'Realizar higiene das mãos de forma independente', prazo: '4 meses', status: 'pendente' },
      { meta: 'Utilizar estratégias de autorregulação quando solicitado', prazo: '3 meses', status: 'em_andamento' },
    ],
    estrategias: [
      'Implementação de sistema PECS para comunicação',
      'Dessensibilização gradual a estímulos sensoriais',
      'Análise comportamental aplicada (ABA)',
      'Criação de rotina visual estruturada',
      'Uso de objetos de autorregulação sensorial',
    ],
    indicadores: [
      'Número de cartões utilizados corretamente por dia',
      'Tempo de tolerância a estímulos sensoriais',
      'Percentual de sucesso nas atividades de autocuidado',
      'Frequência de comportamentos disruptivos',
    ],
    recomendacoesFamilia: [
      'Antecipar transições com apoio visual e linguagem breve.',
      'Observar gatilhos sensoriais e comunicar padrões à equipe terapêutica.',
      'Valorizar pequenas iniciativas de autonomia em rotinas de autocuidado.',
    ],
    observacoesGerais:
      'PEI em revisão clínica. Requer alinhamento entre equipe terapêutica e responsáveis.',
    historicoVersoes: [],
  },
]

export const dominiosAvaliacao = [
  { key: 'comunicacao', label: 'Comunicação', color: 'var(--chart-1)' },
  { key: 'interacaoSocial', label: 'Interação Social', color: 'var(--chart-2)' },
  { key: 'comportamento', label: 'Comportamento', color: 'var(--chart-3)' },
  { key: 'autonomia', label: 'Autonomia', color: 'var(--chart-4)' },
  { key: 'coordenacaoMotora', label: 'Coordenação Motora', color: 'var(--chart-5)' },
  { key: 'atencaoConcentracao', label: 'Atenção/Concentração', color: 'var(--chart-1)' },
  { key: 'aprendizagemCognicao', label: 'Aprendizagem/Cognição', color: 'var(--chart-2)' },
] satisfies Array<{ key: DominioKey; label: string; color: string }>

// Helpers simples mantidos para compatibilidade e seeds
export function getAlunoById(id: string): Aluno | undefined {
  return alunos.find((aluno) => aluno.id === id)
}

export function getProfissionalById(id: string): Profissional | undefined {
  return profissionais.find((profissional) => profissional.id === id)
}

export function getAvaliacoesByAlunoId(alunoId: string): Avaliacao[] {
  return avaliacoes
    .filter((avaliacao) => avaliacao.alunoId === alunoId)
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
}

export function getPEIByAlunoId(alunoId: string): PEI | undefined {
  return peis.find((pei) => pei.alunoId === alunoId)
}

export function getProfissionaisDoAluno(aluno: Aluno): Profissional[] {
  return aluno.profissionais
    .map((id) => profissionais.find((profissional) => profissional.id === id))
    .filter(Boolean) as Profissional[]
}
