'use client'

import { use, useMemo } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Calendar,
  ClipboardList,
  Edit,
  FileText,
  Phone,
  TrendingUp,
  User,
  Users,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useData } from '@/lib/data-context'
import {
  buildAlunoEvolutionData,
  getAlunoAvaliacoes,
  getAlunoPEI,
  getProfissionaisDoAluno,
  getRadarComparison,
  summarizeRecentEvolution,
} from '@/lib/data-utils'
import { dominiosAvaliacao, profissionais } from '@/lib/mock-data'

export default function PerfilAlunoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { alunos, avaliacoes, peis } = useData()

  const aluno = alunos.find((item) => item.id === id)

  const avaliacoesAluno = useMemo(() => getAlunoAvaliacoes(avaliacoes, id), [avaliacoes, id])
  const pei = useMemo(() => getAlunoPEI(peis, id), [id, peis])
  const profissionaisAluno = useMemo(() => (aluno ? getProfissionaisDoAluno(aluno) : []), [aluno])
  const evolucaoData = useMemo(() => buildAlunoEvolutionData(avaliacoesAluno), [avaliacoesAluno])
  const radarData = useMemo(() => getRadarComparison(avaliacoesAluno), [avaliacoesAluno])
  const resumo = useMemo(() => summarizeRecentEvolution(avaliacoesAluno), [avaliacoesAluno])

  if (!aluno) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Aluno não encontrado</h1>
        <p className="text-muted-foreground">O registro pode ter sido removido da base local do navegador.</p>
        <Button asChild>
          <Link href="/alunos">Voltar para a lista</Link>
        </Button>
      </div>
    )
  }

  const ultimaAvaliacao = avaliacoesAluno[0]
  const evolucaoVariant =
    aluno.evolucao === 'positiva' ? 'default' : aluno.evolucao === 'atencao' ? 'destructive' : 'secondary'

  const scoreCards = ultimaAvaliacao
    ? dominiosAvaliacao.slice(0, 4).map((dominio) => ({
        label: dominio.label,
        score: ultimaAvaliacao.dominios[dominio.key],
      }))
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild className="mt-1">
            <Link href="/alunos">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>

          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20 border-4 border-background shadow-sm">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-semibold">
                {aluno.nome
                  .split(' ')
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{aluno.nome}</h1>
                <Badge variant={evolucaoVariant}>
                  {aluno.evolucao === 'positiva'
                    ? 'Evolução positiva'
                    : aluno.evolucao === 'atencao'
                      ? 'Atenção'
                      : 'Estável'}
                </Badge>
              </div>
              <p className="max-w-2xl text-muted-foreground">{aluno.diagnostico}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  {aluno.nivelSuporte}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {aluno.idade} anos
                </span>
                <span className="flex items-center gap-1">
                  <ClipboardList className="h-4 w-4" />
                  {avaliacoesAluno.length} avaliações
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" asChild>
            <Link href={`/alunos/${id}/editar`}>
              <Edit className="mr-2 h-4 w-4" />
              Editar aluno
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/pei?aluno=${id}`}>
              <FileText className="mr-2 h-4 w-4" />
              Abrir PEI
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/avaliacoes/nova?aluno=${id}`}>
              <ClipboardList className="mr-2 h-4 w-4" />
              Nova avaliação
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <Card className="lg:col-span-1">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Última avaliação</p>
            <p className="mt-2 text-xl font-semibold">
              {aluno.ultimaAvaliacao ? new Date(aluno.ultimaAvaliacao).toLocaleDateString('pt-BR') : 'Sem registro'}
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-1">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">PEI atual</p>
            <p className="mt-2 text-xl font-semibold">{pei ? `Versão ${pei.versao}` : 'Não gerado'}</p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Leitura evolutiva recente</p>
            <p className="mt-2 text-base font-medium">{resumo.texto}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="resumo" className="space-y-6">
        <TabsList>
          <TabsTrigger value="resumo">Resumo</TabsTrigger>
          <TabsTrigger value="evolucao">Evolução</TabsTrigger>
          <TabsTrigger value="avaliacoes">Avaliações</TabsTrigger>
          <TabsTrigger value="equipe">Equipe</TabsTrigger>
        </TabsList>

        <TabsContent value="resumo" className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Card>
              <CardHeader>
                <CardTitle>Comparativo por domínio</CardTitle>
                <CardDescription>Comparação entre o registro atual e a primeira avaliação disponível.</CardDescription>
              </CardHeader>
              <CardContent>
                {radarData.length > 0 ? (
                  <div className="h-[340px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="dominio" tick={{ fontSize: 11 }} />
                        <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
                        <Radar
                          name="Atual"
                          dataKey="atual"
                          stroke="hsl(var(--primary))"
                          fill="hsl(var(--primary))"
                          fillOpacity={0.25}
                        />
                        <Radar
                          name="Inicial"
                          dataKey="inicial"
                          stroke="hsl(var(--muted-foreground))"
                          fill="hsl(var(--muted-foreground))"
                          fillOpacity={0.08}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex h-[340px] items-center justify-center text-muted-foreground">
                    Ainda não há dados suficientes para o comparativo.
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Responsáveis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {aluno.responsaveis.map((responsavel, index) => (
                    <div key={index} className="flex items-center gap-3 rounded-2xl border p-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-secondary text-secondary-foreground">
                          {responsavel[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{responsavel}</p>
                        <p className="text-xs text-muted-foreground">Contato de referência</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pontuação mais recente</CardTitle>
                  <CardDescription>Recorte da última avaliação salva.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {scoreCards.length > 0 ? (
                    scoreCards.map((item) => (
                      <div key={item.label} className="rounded-2xl border p-3">
                        <p className="text-sm text-muted-foreground">{item.label}</p>
                        <p className="mt-2 text-2xl font-semibold">{item.score}/5</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-muted-foreground">Ainda não há avaliação registrada.</div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="evolucao" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tendência do aluno</CardTitle>
              <CardDescription>Evolução histórica consolidada por avaliação.</CardDescription>
            </CardHeader>
            <CardContent>
              {evolucaoData.length > 0 ? (
                <div className="h-[340px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={evolucaoData} margin={{ top: 10, right: 10, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="data" tick={{ fontSize: 12 }} />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="media" stroke="hsl(var(--primary))" strokeWidth={2.2} name="Média geral" />
                      <Line type="monotone" dataKey="comunicacao" stroke="hsl(var(--chart-1))" strokeWidth={1.6} name="Comunicação" />
                      <Line type="monotone" dataKey="interacaoSocial" stroke="hsl(var(--chart-2))" strokeWidth={1.6} name="Interação social" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-[340px] items-center justify-center text-muted-foreground">
                  Registre a primeira avaliação para acompanhar a evolução.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="avaliacoes" className="space-y-4">
          {avaliacoesAluno.length === 0 ? (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground">
                Nenhuma avaliação registrada para este aluno.
              </CardContent>
            </Card>
          ) : (
            avaliacoesAluno.map((avaliacao) => {
              const profissional = profissionais.find((item) => item.id === avaliacao.profissionalId)
              return (
                <Card key={avaliacao.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{avaliacao.nome}</CardTitle>
                    <CardDescription className="space-y-1">
                      <span className="block">{new Date(avaliacao.data).toLocaleDateString('pt-BR')} · {profissional?.nome ?? 'Profissional não identificado'}</span>
                      <span className="block text-sm leading-relaxed">{avaliacao.descricao}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {dominiosAvaliacao.map((dominio) => (
                        <div key={dominio.key} className="rounded-2xl border p-3">
                          <p className="text-sm text-muted-foreground">{dominio.label}</p>
                          <p className="mt-2 text-xl font-semibold">{avaliacao.dominios[dominio.key]}/5</p>
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-4 xl:grid-cols-3">
                      <div className="rounded-2xl bg-muted/40 p-4">
                        <p className="text-sm font-medium">Descrição da avaliação</p>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{avaliacao.descricao}</p>
                      </div>
                      <div className="rounded-2xl bg-muted/40 p-4">
                        <p className="text-sm font-medium">Observações qualitativas</p>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{avaliacao.observacoes}</p>
                      </div>
                      <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4">
                        <p className="text-sm font-medium text-primary">Recomendação para a família</p>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{avaliacao.recomendacaoFamilia || 'Nenhuma recomendação registrada nesta avaliação.'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </TabsContent>

        <TabsContent value="equipe" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profissionais vinculados</CardTitle>
              <CardDescription>Equipe associada ao acompanhamento atual.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {profissionaisAluno.map((profissional) => (
                <div key={profissional.id} className="flex items-center gap-3 rounded-2xl border p-4">
                  <Avatar className="h-11 w-11 border">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {profissional.nome
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-medium">{profissional.nome}</p>
                    <p className="text-sm text-muted-foreground">{profissional.especialidade}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="h-3.5 w-3.5" />
                      {profissional.email}
                    </p>
                  </div>
                </div>
              ))}

              {profissionaisAluno.length === 0 && (
                <div className="text-sm text-muted-foreground">Nenhum profissional vinculado.</div>
              )}
            </CardContent>
          </Card>

          {pei && (
            <Card className="border-primary/15 bg-primary/5">
              <CardHeader>
                <CardTitle>PEI em vigor</CardTitle>
                <CardDescription>
                  Versão {pei.versao} · status {pei.status.replace('_', ' ')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">Áreas prioritárias</p>
                  <div className="flex flex-wrap gap-2">
                    {pei.areasPrioritarias.map((area) => (
                      <Badge key={area} variant="secondary">
                        {area}
                      </Badge>
                    ))}
                  </div>
                  <Button asChild>
                    <Link href={`/pei?aluno=${aluno.id}`}>
                      <TrendingUp className="mr-2 h-4 w-4" />
                      Revisar plano completo
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
