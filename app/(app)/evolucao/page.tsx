'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useData } from '@/lib/data-context'
import {
  averageDominios,
  buildAlunoEvolutionData,
  getAlunoAvaliacoes,
  getRadarComparison,
  getTrendForDomain,
  summarizeRecentEvolution,
} from '@/lib/data-utils'
import { dominiosAvaliacao } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

function EvolucaoContent() {
  const searchParams = useSearchParams()
  const alunoIdParam = searchParams.get('aluno')

  const { alunos, avaliacoes } = useData()
  const [selectedAlunoId, setSelectedAlunoId] = useState(alunoIdParam || alunos[0]?.id || '')

  const selectedAluno = alunos.find((aluno) => aluno.id === selectedAlunoId)
  const avaliacoesAluno = useMemo(() => getAlunoAvaliacoes(avaliacoes, selectedAlunoId), [avaliacoes, selectedAlunoId])
  const evolucaoData = useMemo(() => buildAlunoEvolutionData(avaliacoesAluno), [avaliacoesAluno])
  const radarComparativo = useMemo(() => getRadarComparison(avaliacoesAluno), [avaliacoesAluno])
  const resumo = useMemo(() => summarizeRecentEvolution(avaliacoesAluno), [avaliacoesAluno])

  const currentAverage = avaliacoesAluno[0] ? averageDominios(avaliacoesAluno[0].dominios) : 0
  const baselineAverage = avaliacoesAluno[avaliacoesAluno.length - 1]
    ? averageDominios(avaliacoesAluno[avaliacoesAluno.length - 1].dominios)
    : 0
  const averageDelta = Number((currentAverage - baselineAverage).toFixed(1))
  const highlightedDomains = resumo.destaques.length
  const alertDomains = resumo.alertas.length

  if (!selectedAluno) {
    return (
      <Card>
        <CardContent className="p-10 text-center text-muted-foreground">
          Nenhum aluno disponível para exibir a evolução.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[32px] border-primary/15 bg-[radial-gradient(circle_at_top_left,rgba(13,59,102,0.16),transparent_34%),linear-gradient(140deg,rgba(255,255,255,0.98),rgba(240,233,214,0.78))] shadow-[0_30px_80px_-45px_rgba(13,59,102,0.55)]">
        <CardContent className="p-6 md:p-8">
          <div className="grid gap-6 xl:grid-cols-[1.25fr_0.92fr]">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-full bg-[#0D3B66] px-3 py-1 text-white hover:bg-[#0D3B66]">
                  Leitura evolutiva premium
                </Badge>
                <Badge variant="outline" className="rounded-full border-primary/15 bg-white/70 px-3 py-1 text-primary">
                  Análise por domínio
                </Badge>
              </div>

              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border-4 border-white/70 shadow-sm">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                      {selectedAluno.nome
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{selectedAluno.nome}</h1>
                    <p className="text-muted-foreground">
                      {selectedAluno.idade} anos · {selectedAluno.nivelSuporte}
                    </p>
                    <Badge
                      variant={
                        selectedAluno.evolucao === 'positiva'
                          ? 'default'
                          : selectedAluno.evolucao === 'atencao'
                            ? 'destructive'
                            : 'secondary'
                      }
                      className="mt-2 rounded-full"
                    >
                      {selectedAluno.evolucao === 'positiva'
                        ? 'Evolução positiva'
                        : selectedAluno.evolucao === 'atencao'
                          ? 'Atenção clínica'
                          : 'Estável'}
                    </Badge>
                  </div>
                </div>

                <Select value={selectedAlunoId} onValueChange={setSelectedAlunoId}>
                  <SelectTrigger className="w-[300px] rounded-full bg-white/80">
                    <SelectValue placeholder="Selecione um aluno" />
                  </SelectTrigger>
                  <SelectContent>
                    {alunos.map((aluno) => (
                      <SelectItem key={aluno.id} value={aluno.id}>
                        {aluno.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base">
                Compare avaliações, identifique tendências por domínio e use a leitura evolutiva para orientar a atualização do PEI com mais clareza visual.
              </p>

              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Média atual</p>
                  <p className="mt-3 text-3xl font-semibold">{currentAverage ? currentAverage.toFixed(1) : '—'}</p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Variação total</p>
                  <p className={cn('mt-3 text-3xl font-semibold', averageDelta >= 0 ? 'text-emerald-700' : 'text-destructive')}>
                    {averageDelta > 0 ? '+' : ''}{averageDelta.toFixed(1)}
                  </p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Destaques</p>
                  <p className="mt-3 text-3xl font-semibold">{highlightedDomains}</p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Alertas</p>
                  <p className="mt-3 text-3xl font-semibold">{alertDomains}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/70 bg-[#0D3B66] p-6 text-white shadow-[0_20px_60px_-35px_rgba(13,59,102,0.85)]">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/70">Leitura executiva</p>
              <p className="mt-4 text-lg font-semibold">Resumo automatizado do período recente</p>
              <p className="mt-3 text-sm leading-7 text-white/80">{resumo.texto}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
                  <p className="text-sm text-white/65">Avaliações consideradas</p>
                  <p className="mt-2 text-2xl font-semibold">{avaliacoesAluno.length}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
                  <p className="text-sm text-white/65">Último registro</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {selectedAluno.ultimaAvaliacao
                      ? new Date(selectedAluno.ultimaAvaliacao).toLocaleDateString('pt-BR')
                      : '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.24fr_0.96fr]">
        <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">Linha do tempo dos domínios</CardTitle>
            <CardDescription>Evolução histórica consolidada por avaliação registrada.</CardDescription>
          </CardHeader>
          <CardContent>
            {evolucaoData.length > 0 ? (
              <div className="h-[360px] rounded-[24px] border border-border/70 bg-[linear-gradient(180deg,rgba(13,59,102,0.02),rgba(13,59,102,0.06))] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={evolucaoData} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="data" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 18, borderColor: 'hsl(var(--border))', backgroundColor: 'rgba(255,255,255,0.96)' }} />
                    <Legend />
                    <Line type="monotone" dataKey="media" stroke="hsl(var(--primary))" strokeWidth={2.5} name="Média geral" dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="comunicacao" stroke="hsl(var(--chart-1))" strokeWidth={1.8} name="Comunicação" dot={false} />
                    <Line type="monotone" dataKey="interacaoSocial" stroke="hsl(var(--chart-2))" strokeWidth={1.8} name="Interação social" dot={false} />
                    <Line type="monotone" dataKey="autonomia" stroke="hsl(var(--chart-4))" strokeWidth={1.8} name="Autonomia" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[360px] items-center justify-center rounded-[24px] border border-dashed text-muted-foreground">
                Registre pelo menos uma avaliação para visualizar a evolução.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">Radar comparativo</CardTitle>
            <CardDescription>Registro atual versus primeiro registro disponível.</CardDescription>
          </CardHeader>
          <CardContent>
            {radarComparativo.length > 0 ? (
              <div className="h-[360px] rounded-[24px] border border-border/70 bg-[linear-gradient(180deg,rgba(13,59,102,0.02),rgba(13,59,102,0.06))] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarComparativo}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="dominio" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
                    <Radar
                      name="Atual"
                      dataKey="atual"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.24}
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
              <div className="flex h-[360px] items-center justify-center rounded-[24px] border border-dashed text-muted-foreground">
                São necessárias ao menos duas avaliações para o comparativo.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.94fr_1.26fr]">
        <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">Resumo textual</CardTitle>
            <CardDescription>Leitura automática baseada nos registros mais recentes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-[24px] border border-primary/10 bg-primary/5 p-4">
              <p className="text-sm leading-7 text-muted-foreground">{resumo.texto}</p>
            </div>

            <div>
              <p className="text-sm font-medium">Domínios com destaque</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {resumo.destaques.length > 0 ? (
                  resumo.destaques.map((item) => (
                    <Badge key={item} variant="outline" className="rounded-full border-emerald-500/40 bg-emerald-500/5 px-3 py-1 text-emerald-700">
                      {item}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">Sem destaque acentuado neste recorte.</span>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium">Pontos de atenção</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {resumo.alertas.length > 0 ? (
                  resumo.alertas.map((item) => (
                    <Badge key={item} variant="outline" className="rounded-full border-destructive/40 bg-destructive/5 px-3 py-1 text-destructive">
                      {item}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">Nenhum alerta forte identificado neste período.</span>
                )}
              </div>
            </div>

            <div className="rounded-[24px] border border-border/70 bg-muted/20 p-4">
              <p className="text-sm text-muted-foreground">Síntese da trajetória</p>
              <div className="mt-3 space-y-3">
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Evolução acumulada</span>
                    <span className={averageDelta >= 0 ? 'font-medium text-emerald-700' : 'font-medium text-destructive'}>
                      {averageDelta > 0 ? '+' : ''}{averageDelta.toFixed(1)}
                    </span>
                  </div>
                  <Progress value={Math.min(100, Math.max(10, currentAverage * 20))} className="h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">Tendência por domínio</CardTitle>
            <CardDescription>Comparação entre a avaliação mais recente e a imediatamente anterior.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {dominiosAvaliacao.map((dominio) => {
              const trend = getTrendForDomain(avaliacoesAluno, dominio.key)
              const Icon = trend.trend === 'up' ? ArrowUpRight : trend.trend === 'down' ? ArrowDownRight : Minus
              const tone =
                trend.trend === 'up'
                  ? 'text-emerald-600'
                  : trend.trend === 'down'
                    ? 'text-destructive'
                    : 'text-muted-foreground'

              return (
                <div key={dominio.key} className="rounded-[24px] border border-border/70 bg-white/70 p-4 transition-colors hover:bg-primary/5">
                  <p className="text-sm text-muted-foreground">{dominio.label}</p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-2xl font-semibold">
                        {avaliacoesAluno[0]?.dominios[dominio.key] ?? '—'}/5
                      </p>
                      <p className={cn('mt-1 flex items-center gap-1 text-sm font-medium', tone)}>
                        <Icon className="h-4 w-4" />
                        {trend.diff > 0 ? `+${trend.diff}` : trend.diff}
                      </p>
                    </div>
                    <div className={tone}>
                      {trend.trend === 'up' ? (
                        <TrendingUp className="h-5 w-5" />
                      ) : trend.trend === 'down' ? (
                        <TrendingDown className="h-5 w-5" />
                      ) : (
                        <Minus className="h-5 w-5" />
                      )}
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Desempenho atual</span>
                      <span>{Math.round(((avaliacoesAluno[0]?.dominios[dominio.key] ?? 0) / 5) * 100)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-primary/8">
                      <div
                        className={cn(
                          'h-2 rounded-full',
                          trend.trend === 'up'
                            ? 'bg-emerald-600'
                            : trend.trend === 'down'
                              ? 'bg-destructive'
                              : 'bg-primary/60'
                        )}
                        style={{ width: `${Math.max(8, ((avaliacoesAluno[0]?.dominios[dominio.key] ?? 0) / 5) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl">Curva de média geral</CardTitle>
          <CardDescription>Visual mais sintético para apresentação a gestores e responsáveis.</CardDescription>
        </CardHeader>
        <CardContent>
          {evolucaoData.length > 0 ? (
            <div className="h-[260px] rounded-[24px] border border-border/70 bg-[linear-gradient(180deg,rgba(13,59,102,0.02),rgba(13,59,102,0.06))] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={evolucaoData} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaMediaAluno" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="data" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 18, borderColor: 'hsl(var(--border))', backgroundColor: 'rgba(255,255,255,0.96)' }} />
                  <Area type="monotone" dataKey="media" stroke="hsl(var(--primary))" fill="url(#areaMediaAluno)" strokeWidth={2.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[260px] items-center justify-center rounded-[24px] border border-dashed text-muted-foreground">
              Sem dados suficientes para curva de média.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function EvolucaoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <EvolucaoContent />
    </Suspense>
  )
}
