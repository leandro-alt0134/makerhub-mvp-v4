import type {
  Aluno,
  Avaliacao,
  DominioKey,
  DominiosAvaliacaoValues,
  EvolucaoStatus,
  MetaCurtoPrazo,
  PEI,
  PEIVersionSnapshot,
  Profissional,
} from './mock-data'
import { dominiosAvaliacao, profissionais } from './mock-data'

export const DOMAIN_LABELS = Object.fromEntries(
  dominiosAvaliacao.map((item) => [item.key, item.label])
) as Record<DominioKey, string>

export function calculateAge(dataNascimento: string): number {
  if (!dataNascimento) return 0
  const hoje = new Date()
  const nascimento = new Date(dataNascimento)
  let idade = hoje.getFullYear() - nascimento.getFullYear()
  const diffMes = hoje.getMonth() - nascimento.getMonth()
  if (diffMes < 0 || (diffMes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade -= 1
  }
  return idade
}

export function averageDominios(dominios: DominiosAvaliacaoValues): number {
  const valores = Object.values(dominios)
  return valores.reduce((acc, value) => acc + value, 0) / valores.length
}

export function normalizeAvaliacao(avaliacao: Avaliacao): Avaliacao {
  return {
    ...avaliacao,
    nome: avaliacao.nome?.trim() || 'Avaliação de acompanhamento',
    descricao: avaliacao.descricao?.trim() || 'Registro clínico estruturado do atendimento.',
    recomendacaoFamilia: avaliacao.recomendacaoFamilia?.trim() || '',
    observacoes: avaliacao.observacoes?.trim() || '',
  }
}

export function collectFamilyRecommendations(avaliacoesAluno: Avaliacao[], limit = 4) {
  const normalized = avaliacoesAluno
    .map((avaliacao) => normalizeAvaliacao(avaliacao).recomendacaoFamilia)
    .map((item) => item.trim())
    .filter(Boolean)

  return [...new Set(normalized)].slice(0, limit)
}

export function sortByDateDesc<T extends { data: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
}

export function sortByIsoDateAsc<T extends { data: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
}

export function getAlunoAvaliacoes(avaliacoes: Avaliacao[], alunoId: string): Avaliacao[] {
  return sortByDateDesc(
    avaliacoes
      .filter((avaliacao) => avaliacao.alunoId === alunoId)
      .map((avaliacao) => normalizeAvaliacao(avaliacao))
  )
}

export function getAlunoPEI(peis: PEI[], alunoId: string): PEI | undefined {
  return peis
    .filter((pei) => pei.alunoId === alunoId)
    .sort((a, b) => b.versao - a.versao)[0]
}

export function getProfissionalById(id: string): Profissional | undefined {
  return profissionais.find((profissional) => profissional.id === id)
}

export function getProfissionaisDoAluno(aluno: Aluno): Profissional[] {
  return aluno.profissionais
    .map((profissionalId) => getProfissionalById(profissionalId))
    .filter(Boolean) as Profissional[]
}

export function calculateAlunoEvolucao(avaliacoesAluno: Avaliacao[]): EvolucaoStatus {
  if (avaliacoesAluno.length === 0) return 'estavel'
  const ultima = avaliacoesAluno[0]
  const mediaAtual = averageDominios(ultima.dominios)

  if (avaliacoesAluno.length === 1) {
    if (mediaAtual >= 3.8) return 'positiva'
    if (mediaAtual <= 2.4) return 'atencao'
    return 'estavel'
  }

  const referencia = avaliacoesAluno[Math.min(1, avaliacoesAluno.length - 1)]
  const delta = mediaAtual - averageDominios(referencia.dominios)

  if (delta >= 0.3 || mediaAtual >= 4) return 'positiva'
  if (delta <= -0.3 || mediaAtual <= 2.4) return 'atencao'
  return 'estavel'
}

export function enrichAlunosWithInsights(alunos: Aluno[], avaliacoes: Avaliacao[]): Aluno[] {
  return alunos.map((aluno) => {
    const avaliacoesAluno = getAlunoAvaliacoes(avaliacoes, aluno.id)
    const ultimaAvaliacao = avaliacoesAluno[0]?.data
    const evolucao = calculateAlunoEvolucao(avaliacoesAluno)

    return {
      ...aluno,
      idade: calculateAge(aluno.dataNascimento),
      ultimaAvaliacao,
      evolucao,
    }
  })
}

export function buildDashboardStats(alunos: Aluno[], avaliacoes: Avaliacao[], peis: PEI[]) {
  const alunosAtivos = alunos.filter((aluno) => aluno.status === 'ativo')
  const avaliadosNosUltimos45Dias = alunosAtivos.filter((aluno) => {
    if (!aluno.ultimaAvaliacao) return false
    const diff = Date.now() - new Date(aluno.ultimaAvaliacao).getTime()
    return diff <= 1000 * 60 * 60 * 24 * 45
  })
  const avaliacoesPendentes = alunosAtivos.length - avaliadosNosUltimos45Dias.length
  const evolucaoPositiva = alunosAtivos.filter((aluno) => aluno.evolucao === 'positiva').length
  const alertasAtencao = alunosAtivos.filter((aluno) => aluno.evolucao === 'atencao').length
  const peisAprovados = peis.filter((pei) => pei.status === 'aprovado').length

  return {
    totalAlunos: alunosAtivos.length,
    avaliacoesPendentes,
    evolucaoPositiva,
    alertasAtencao,
    peisAprovados,
  }
}

export function buildGeneralEvolutionSeries(avaliacoes: Avaliacao[]) {
  const byMonth = new Map<string, { total: number; count: number; label: string; order: number }>()

  avaliacoes.forEach((avaliacao) => {
    const data = new Date(avaliacao.data)
    const key = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`
    const label = data.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
    const current = byMonth.get(key) ?? { total: 0, count: 0, label, order: data.getTime() }
    current.total += averageDominios(avaliacao.dominios)
    current.count += 1
    current.order = new Date(data.getFullYear(), data.getMonth(), 1).getTime()
    byMonth.set(key, current)
  })

  return [...byMonth.values()]
    .sort((a, b) => a.order - b.order)
    .slice(-6)
    .map((item) => ({
      mes: item.label.replace('.', ''),
      media: Number((item.total / item.count).toFixed(2)),
    }))
}

export function buildAlunoEvolutionData(avaliacoesAluno: Avaliacao[]) {
  return sortByIsoDateAsc(avaliacoesAluno).map((avaliacao) => ({
    data: new Date(avaliacao.data).toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).replace('.', ''),
    comunicacao: avaliacao.dominios.comunicacao,
    interacaoSocial: avaliacao.dominios.interacaoSocial,
    comportamento: avaliacao.dominios.comportamento,
    autonomia: avaliacao.dominios.autonomia,
    coordenacaoMotora: avaliacao.dominios.coordenacaoMotora,
    atencaoConcentracao: avaliacao.dominios.atencaoConcentracao,
    aprendizagemCognicao: avaliacao.dominios.aprendizagemCognicao,
    media: Number(averageDominios(avaliacao.dominios).toFixed(1)),
  }))
}

export function summarizeRecentEvolution(avaliacoesAluno: Avaliacao[]) {
  if (avaliacoesAluno.length === 0) {
    return {
      texto: 'Ainda não há avaliações registradas para gerar uma leitura evolutiva.',
      destaques: [] as string[],
      alertas: [] as string[],
      deltaMedio: 0,
    }
  }

  const ultima = avaliacoesAluno[0]
  const referencia = avaliacoesAluno[Math.min(1, avaliacoesAluno.length - 1)]
  const deltaMedio = averageDominios(ultima.dominios) - averageDominios(referencia.dominios)

  const destaques = dominiosAvaliacao
    .filter((dominio) => ultima.dominios[dominio.key] - referencia.dominios[dominio.key] >= 1)
    .map((dominio) => dominio.label)

  const alertas = dominiosAvaliacao
    .filter((dominio) => ultima.dominios[dominio.key] - referencia.dominios[dominio.key] <= -1)
    .map((dominio) => dominio.label)

  let texto = 'O aluno apresenta estabilidade no período recente.'
  if (deltaMedio >= 0.3) {
    texto = 'O aluno demonstra progresso consistente nas avaliações mais recentes.'
  } else if (deltaMedio <= -0.3) {
    texto = 'Há sinais de regressão em parte dos domínios e o caso pede revisão de estratégia.'
  }

  return { texto, destaques, alertas, deltaMedio: Number(deltaMedio.toFixed(2)) }
}

export function getRadarComparison(avaliacoesAluno: Avaliacao[]) {
  if (avaliacoesAluno.length === 0) return []
  const ultima = avaliacoesAluno[0]
  const referencia = avaliacoesAluno[avaliacoesAluno.length - 1]

  return dominiosAvaliacao.map((dominio) => ({
    dominio: dominio.label,
    atual: ultima.dominios[dominio.key],
    inicial: referencia.dominios[dominio.key],
    fullMark: 5,
  }))
}

export function getTrendForDomain(avaliacoesAluno: Avaliacao[], dominio: DominioKey) {
  if (avaliacoesAluno.length < 2) {
    return { trend: 'neutral' as const, diff: 0 }
  }
  const ultima = avaliacoesAluno[0].dominios[dominio]
  const anterior = avaliacoesAluno[1].dominios[dominio]
  const diff = ultima - anterior
  return {
    trend: diff > 0 ? ('up' as const) : diff < 0 ? ('down' as const) : ('neutral' as const),
    diff,
  }
}

export function buildUpcomingSessions(alunos: Aluno[]) {
  return alunos
    .filter((aluno) => aluno.status === 'ativo')
    .slice(0, 4)
    .map((aluno, index) => {
      const profissional = getProfissionaisDoAluno(aluno)[0]
      const data = new Date()
      data.setDate(data.getDate() + index + 1)
      data.setHours(9 + index * 2, index % 2 === 0 ? 0 : 30, 0, 0)
      return {
        alunoId: aluno.id,
        aluno: aluno.nome,
        profissional: profissional?.nome ?? 'Equipe multidisciplinar',
        data: data.toISOString(),
        horario: data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      }
    })
}

export function createPEISnapshot(pei: PEI): PEIVersionSnapshot {
  return {
    versao: pei.versao,
    status: pei.status,
    data: pei.dataAprovacao || pei.dataGeracao,
    resumo: `${pei.areasPrioritarias.slice(0, 2).join(' · ')}${pei.areasPrioritarias.length > 2 ? ' · ...' : ''}`,
    conteudo: {
      areasPrioritarias: [...pei.areasPrioritarias],
      objetivosGerais: [...pei.objetivosGerais],
      metasCurtoPrazo: pei.metasCurtoPrazo.map((meta) => ({ ...meta })),
      estrategias: [...pei.estrategias],
      indicadores: [...pei.indicadores],
      recomendacoesFamilia: [...pei.recomendacoesFamilia],
      observacoesGerais: pei.observacoesGerais,
    },
  }
}

export function normalizePEI(pei: PEI): PEI {
  return {
    ...pei,
    recomendacoesFamilia: pei.recomendacoesFamilia ?? [],
    observacoesGerais: pei.observacoesGerais ?? '',
    historicoVersoes: (pei.historicoVersoes ?? []).map((snapshot) => ({
      ...snapshot,
      conteudo: {
        ...snapshot.conteudo,
        recomendacoesFamilia: snapshot.conteudo.recomendacoesFamilia ?? [],
        observacoesGerais: snapshot.conteudo.observacoesGerais ?? '',
      },
    })),
  }
}

const estrategiaPorDominio: Partial<Record<DominioKey, string[]>> = {
  comunicacao: [
    'Uso de comunicação alternativa aumentativa com apoio visual.',
    'Modelagem de frases curtas em atividades funcionais.',
  ],
  interacaoSocial: [
    'Atividades mediadas de troca de turnos e jogos cooperativos.',
    'Ensaios de interação com pares em pequenos grupos.',
  ],
  comportamento: [
    'Estratégias de autorregulação com rotina visual e reforço positivo.',
    'Registro ABC para padrões comportamentais críticos.',
  ],
  autonomia: [
    'Sequências visuais para rotina diária e autocuidado.',
    'Treino de independência com fading gradual de ajuda.',
  ],
  coordenacaoMotora: [
    'Circuitos motores e tarefas finas integradas ao brincar.',
    'Atividades sensório-motoras orientadas por terapeuta ocupacional.',
  ],
  atencaoConcentracao: [
    'Sessões curtas com intervalos programados e metas objetivas.',
    'Ambiente estruturado com redução de estímulos distratores.',
  ],
  aprendizagemCognicao: [
    'Adaptação de tarefas acadêmicas com pistas visuais.',
    'Repetição espaçada e instruções em pequenos passos.',
  ],
}

const metaTemplates: Record<DominioKey, (label: string) => MetaCurtoPrazo> = {
  comunicacao: () => ({ meta: 'Ampliar iniciativas comunicativas funcionais em contexto terapêutico.', prazo: '8 semanas', status: 'pendente' }),
  interacaoSocial: () => ({ meta: 'Participar de interações mediadas com pares por ao menos 10 minutos.', prazo: '10 semanas', status: 'pendente' }),
  comportamento: () => ({ meta: 'Aplicar estratégia combinada de autorregulação com apoio mínimo.', prazo: '6 semanas', status: 'pendente' }),
  autonomia: () => ({ meta: 'Executar rotina funcional com sequência visual e menor necessidade de ajuda.', prazo: '8 semanas', status: 'pendente' }),
  coordenacaoMotora: () => ({ meta: 'Melhorar organização motora em tarefas finas e amplas adequadas à faixa etária.', prazo: '10 semanas', status: 'pendente' }),
  atencaoConcentracao: () => ({ meta: 'Manter atenção sustentada em atividade estruturada por tempo progressivamente maior.', prazo: '6 semanas', status: 'pendente' }),
  aprendizagemCognicao: () => ({ meta: 'Responder a instruções acadêmicas em etapas curtas com menor mediação.', prazo: '8 semanas', status: 'pendente' }),
}

export function generatePEISuggestion(aluno: Aluno, avaliacoesAluno: Avaliacao[]): Omit<PEI, 'id' | 'versao' | 'historicoVersoes'> {
  const ultima = avaliacoesAluno[0]
  const baseDate = new Date().toISOString().split('T')[0]

  if (!ultima) {
    return {
      alunoId: aluno.id,
      status: 'rascunho',
      dataGeracao: baseDate,
      areasPrioritarias: ['Comunicação funcional', 'Autonomia', 'Organização da rotina'],
      objetivosGerais: [
        'Estruturar um plano inicial de observação clínica e metas graduais.',
        'Consolidar rotina previsível para favorecer adaptação e participação.',
      ],
      metasCurtoPrazo: [
        { meta: 'Definir linha de base dos principais domínios com a equipe.', prazo: '30 dias', status: 'pendente' },
        { meta: 'Alinhar estratégias prioritárias com responsáveis e profissionais.', prazo: '30 dias', status: 'pendente' },
      ],
      estrategias: [
        'Rotina visual com revisão semanal.',
        'Reunião interdisciplinar para definição de prioridades.',
      ],
      indicadores: [
        'Adesão à rotina combinada.',
        'Frequência de registros pelos profissionais.',
      ],
      recomendacoesFamilia: [
        'Compartilhar com a equipe situações de rotina que geram maior engajamento ou desconforto.',
        'Manter uma rotina previsível com apoio visual simples em casa.',
      ],
      observacoesGerais: 'Sugestão inicial gerada sem histórico avaliativo robusto. Requer validação clínica.',
      dataAprovacao: undefined,
    }
  }

  const dominiosOrdenados = [...dominiosAvaliacao].sort(
    (a, b) => ultima.dominios[a.key] - ultima.dominios[b.key]
  )
  const dominiosPrioritarios = dominiosOrdenados.slice(0, 3)

  const areasPrioritarias = dominiosPrioritarios.map((dominio) => dominio.label)
  const objetivosGerais = dominiosPrioritarios.map(
    (dominio) => `Elevar o desempenho em ${dominio.label.toLowerCase()} com intervenções consistentes e monitoráveis.`
  )
  const metasCurtoPrazo = dominiosPrioritarios.map((dominio) => metaTemplates[dominio.key](dominio.label))
  const estrategias = dominiosPrioritarios.flatMap((dominio) => estrategiaPorDominio[dominio.key] ?? []).slice(0, 6)
  const indicadores = dominiosPrioritarios.map(
    (dominio) => `Evolução da pontuação em ${dominio.label.toLowerCase()} nas próximas avaliações.`
  )
  const recomendacoesFamilia = collectFamilyRecommendations(avaliacoesAluno)

  const resumo = summarizeRecentEvolution(avaliacoesAluno)

  return {
    alunoId: aluno.id,
    status: 'rascunho',
    dataGeracao: baseDate,
    dataAprovacao: undefined,
    areasPrioritarias,
    objetivosGerais,
    metasCurtoPrazo,
    estrategias,
    indicadores,
    recomendacoesFamilia:
      recomendacoesFamilia.length > 0
        ? recomendacoesFamilia
        : [
            'Compartilhar com a equipe situações de maior regulação e de maior desafio observadas em casa.',
            'Aplicar em casa estratégias simples alinhadas com a rotina terapêutica e registrar a resposta do aluno.',
          ],
    observacoesGerais: `${resumo.texto} Sugestão automatizada para revisão do profissional responsável.`,
  }
}

export function toTextareaValue(items: string[]) {
  return items.join('\n')
}

export function fromTextareaValue(value: string) {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
}
