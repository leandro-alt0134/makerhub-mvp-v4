'use client'

import Link from 'next/link'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useData } from '@/lib/data-context'
import {
  averageDominios,
  buildDashboardStats,
  buildGeneralEvolutionSeries,
  buildUpcomingSessions,
  getProfissionaisDoAluno,
} from '@/lib/data-utils'
import { cn } from '@/lib/utils'
import { useSession } from '@/lib/session-context'

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  badgeText,
  tone = 'default',
}: {
  title: string
  value: number
  description: string
  icon: React.ElementType
  badgeText?: string
  tone?: 'default' | 'success' | 'warning' | 'destructive'
}) {
  const styles = {
    default: {
      wrapper: 'border-primary/10 bg-white/90 shadow-[0_18px_50px_-35px_rgba(13,59,102,0.45)]',
      icon: 'bg-[#0D3B66]/8 text-[#0D3B66]',
      badge: 'border-[#0D3B66]/15 text-[#0D3B66]',
    },
    success: {
      wrapper: 'border-emerald-500/15 bg-white/90 shadow-[0_18px_50px_-35px_rgba(46,139,87,0.35)]',
      icon: 'bg-emerald-500/10 text-emerald-700',
      badge: 'border-emerald-500/20 text-emerald-700',
    },
    warning: {
      wrapper: 'border-amber-500/15 bg-white/90 shadow-[0_18px_50px_-35px_rgba(247,183,49,0.35)]',
      icon: 'bg-amber-500/12 text-amber-700',
      badge: 'border-amber-500/20 text-amber-700',
    },
    destructive: {
      wrapper: 'border-destructive/15 bg-white/90 shadow-[0_18px_50px_-35px_rgba(220,38,38,0.35)]',
      icon: 'bg-destructive/10 text-destructive',
      badge: 'border-destructive/20 text-destructive',
    },
  }[tone]

  return (
    <Card className={cn('overflow-hidden rounded-[28px] backdrop-blur-sm', styles.wrapper)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className={cn('rounded-[20px] p-3', styles.icon)}>
            <Icon className="h-5 w-5" />
          </div>
          {badgeText ? (
            <Badge variant="outline" className={cn('rounded-full bg-white/80 px-3 py-1', styles.badge)}>
              {badgeText}
            </Badge>
          ) : null}
        </div>

        <div className="mt-5 space-y-1.5">
          <p className="text-3xl font-semibold tracking-tight">{value}</p>
          <p className="font-medium text-foreground">{title}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { alunos, avaliacoes, peis } = useData()
  const { role, profile } = useSession()

  const stats = buildDashboardStats(alunos, avaliacoes, peis)
  const evolucaoGeral = buildGeneralEvolutionSeries(avaliacoes)
  const proximosAcompanhamentos = buildUpcomingSessions(alunos)
  const alunosRecentes = [...alunos]
    .sort((a, b) => new Date(b.ultimaAvaliacao ?? b.dataInicio).getTime() - new Date(a.ultimaAvaliacao ?? a.dataInicio).getTime())
    .slice(0, 5)

  const quickActions = [
    { href: '/alunos/novo', label: 'Cadastrar aluno', description: 'Adicionar novo acompanhamento', icon: Users },
    { href: '/avaliacoes/nova', label: 'Registrar avaliação', description: 'Simular novo lançamento clínico', icon: ClipboardList },
    { href: '/pei', label: 'Gerar ou revisar PEI', description: 'Construção assistida e edição manual', icon: FileText },
  ]

  const latestAverage = evolucaoGeral[evolucaoGeral.length - 1]?.media ?? 0
  const previousAverage = evolucaoGeral[evolucaoGeral.length - 2]?.media ?? latestAverage
  const evolutionDelta = Number((latestAverage - previousAverage).toFixed(1))
  const peisCoverage = stats.totalAlunos > 0 ? Math.round((stats.peisAprovados / stats.totalAlunos) * 100) : 0
  const freshnessCoverage = stats.totalAlunos > 0 ? Math.round(((stats.totalAlunos - stats.avaliacoesPendentes) / stats.totalAlunos) * 100) : 0
  const averageScore = avaliacoes.length > 0 ? averageDominios(avaliacoes[0].dominios) : 0

  const executiveBullets = role === 'gestor'
    ? [
        `${stats.evolucaoPositiva} alunos com leitura positiva no recorte mais recente.`,
        `${stats.peisAprovados} PEIs aprovados e prontos para demonstração institucional.`,
        `${stats.avaliacoesPendentes} casos pedem nova rodada de avaliação ou revisão da rotina.`,
      ]
    : [
        `${stats.evolucaoPositiva} alunos já exibem resposta clínica favorável.`,
        `${stats.avaliacoesPendentes} acompanhamentos precisam de novo registro nas próximas semanas.`,
        `${stats.peisAprovados} planos estão formalizados para alinhamento com família e equipe.`,
      ]

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[32px] border-primary/15 bg-[radial-gradient(circle_at_top_left,rgba(13,59,102,0.18),transparent_38%),linear-gradient(135deg,rgba(255,255,255,0.98),rgba(245,239,216,0.88))] shadow-[0_30px_80px_-45px_rgba(13,59,102,0.55)]">
        <CardContent className="p-6 md:p-8">
          <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr] xl:items-start">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-full bg-[#0D3B66] px-3 py-1 text-white hover:bg-[#0D3B66]">
                  {role === 'gestor' ? 'Visão executiva' : 'Visão clínica'}
                </Badge>
                <Badge variant="outline" className="rounded-full border-primary/15 bg-white/70 px-3 py-1 text-primary">
                  Base local persistida
                </Badge>
              </div>

              <div className="space-y-3">
                <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                  Dashboard para auxilio na tomada de decisão.
                </h1>
                <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base">
                  {role === 'gestor'
                    ? 'Consolide indicadores da operação, identifique prioridades e conduza a demonstração do MVP com linguagem visual mais executiva.'
                    : 'Acompanhe seus alunos, entenda a evolução recente e avance com fluidez para avaliação, análise e PEI.'}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm backdrop-blur-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Média atual</p>
                  <p className="mt-3 text-3xl font-semibold text-foreground">{latestAverage ? latestAverage.toFixed(1) : '—'}</p>
                  <p className="mt-1 text-sm text-muted-foreground">Indicador consolidado dos domínios recentes.</p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm backdrop-blur-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Variação recente</p>
                  <p className={cn('mt-3 text-3xl font-semibold', evolutionDelta >= 0 ? 'text-emerald-700' : 'text-destructive')}>
                    {evolutionDelta > 0 ? '+' : ''}{evolutionDelta.toFixed(1)}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">Comparada ao recorte imediatamente anterior.</p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm backdrop-blur-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Cobertura do PEI</p>
                  <p className="mt-3 text-3xl font-semibold text-foreground">{peisCoverage}%</p>
                  <p className="mt-1 text-sm text-muted-foreground">Alunos com plano aprovado no conjunto atual.</p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/70 bg-[#0D3B66] p-6 text-white shadow-[0_20px_60px_-35px_rgba(13,59,102,0.85)]">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14 border border-white/15">
                  <AvatarFallback className="bg-white/10 text-white">{profile.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-lg font-semibold">{profile.nome}</p>
                  <p className="text-sm text-white/75">{profile.cargo}</p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {executiveBullets.map((bullet) => (
                  <div key={bullet} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F7B731]" />
                    <p className="text-sm leading-6 text-white/85">{bullet}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total de alunos"
          value={stats.totalAlunos}
          description="Alunos ativos no ambiente demonstrativo"
          icon={Users}
          badgeText="Ambiente local"
        />
        <StatCard
          title="Avaliações pendentes"
          value={stats.avaliacoesPendentes}
          description="Casos sem atualização recente nas últimas semanas"
          icon={ClipboardList}
          tone="warning"
          badgeText={`${Math.max(0, 100 - freshnessCoverage)}% atenção`}
        />
        <StatCard
          title="Evolução positiva"
          value={stats.evolucaoPositiva}
          description="Casos com tendência favorável no recorte mais recente"
          icon={TrendingUp}
          tone="success"
          badgeText="Leitura favorável"
        />
        <StatCard
          title="Alertas de atenção"
          value={stats.alertasAtencao}
          description="Casos que merecem revisão clínica ou de rotina"
          icon={AlertTriangle}
          tone="destructive"
          badgeText="Prioridade"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_0.92fr]">
        <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-xl">Evolução consolidada</CardTitle>
              <CardDescription>Média dos domínios avaliados a partir dos registros salvos no navegador.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="rounded-full">
              <Link href="/evolucao" className="flex items-center gap-1">
                Ver detalhes
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-wrap gap-2">
              <Badge variant="outline" className="rounded-full border-primary/15 bg-primary/5 px-3 py-1 text-primary">
                Média recente {latestAverage ? latestAverage.toFixed(1) : '—'} / 5
              </Badge>
              <Badge variant="outline" className="rounded-full border-emerald-500/15 bg-emerald-500/5 px-3 py-1 text-emerald-700">
                Último recorte {evolutionDelta > 0 ? 'em alta' : evolutionDelta < 0 ? 'em revisão' : 'estável'}
              </Badge>
            </div>
            <div className="h-[330px] rounded-[24px] border border-border/70 bg-[linear-gradient(180deg,rgba(13,59,102,0.02),rgba(13,59,102,0.07))] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={evolucaoGeral} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="mediaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.34} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="mes" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 18, borderColor: 'hsl(var(--border))', backgroundColor: 'rgba(255,255,255,0.96)' }}
                    formatter={(value: number) => [`${value.toFixed(1)} / 5`, 'Média']}
                  />
                  <Area
                    type="monotone"
                    dataKey="media"
                    stroke="hsl(var(--primary))"
                    fill="url(#mediaGradient)"
                    strokeWidth={2.4}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Leitura executiva</CardTitle>
            <CardDescription>Resumo visual do momento atual da operação demonstrativa.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-[24px] border border-primary/10 bg-primary/5 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-primary">Avaliações em dia</p>
                  <p className="mt-1 text-3xl font-semibold text-foreground">{freshnessCoverage}%</p>
                </div>
                <div className="h-14 w-14 rounded-full border-4 border-primary/15 bg-white/80 p-1">
                  <div
                    className="flex h-full w-full items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
                  >
                    {freshnessCoverage}%
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Cobertura de PEI aprovado</span>
                  <span className="font-medium text-foreground">{peisCoverage}%</span>
                </div>
                <div className="h-2 rounded-full bg-primary/10">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${peisCoverage}%` }} />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Evolução positiva na base</span>
                  <span className="font-medium text-foreground">
                    {stats.totalAlunos > 0 ? Math.round((stats.evolucaoPositiva / stats.totalAlunos) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-emerald-500/10">
                  <div
                    className="h-2 rounded-full bg-emerald-600"
                    style={{ width: `${stats.totalAlunos > 0 ? Math.round((stats.evolucaoPositiva / stats.totalAlunos) * 100) : 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3">
              <div className="rounded-[22px] border border-border/70 bg-muted/25 p-4">
                <p className="text-sm text-muted-foreground">Leitura mais recente</p>
                <p className="mt-2 text-lg font-semibold text-foreground">{averageScore ? averageScore.toFixed(1) : '—'} / 5</p>
                <p className="mt-1 text-sm text-muted-foreground">Último lançamento considerado no contexto geral do painel.</p>
              </div>
              <div className="rounded-[22px] border border-border/70 bg-muted/25 p-4">
                <p className="text-sm text-muted-foreground">Próxima etapa sugerida</p>
                <p className="mt-2 text-base font-semibold text-foreground">
                  Cadastre uma nova avaliação e conclua o fluxo com revisão de PEI.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.22fr_0.96fr]">
        <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-xl">Alunos recentes</CardTitle>
              <CardDescription>Registros mais recentes de acompanhamento e evolução.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="rounded-full">
              <Link href="/alunos" className="flex items-center gap-1">
                Ver todos
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            {alunosRecentes.map((aluno) => {
              const equipe = getProfissionaisDoAluno(aluno)
              const badgeVariant =
                aluno.evolucao === 'positiva' ? 'default' : aluno.evolucao === 'atencao' ? 'destructive' : 'secondary'

              return (
                <Link
                  key={aluno.id}
                  href={`/alunos/${aluno.id}`}
                  className="group flex items-center gap-4 rounded-[24px] border border-border/70 bg-white/70 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:bg-primary/5"
                >
                  <Avatar className="h-12 w-12 border border-primary/10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {aluno.nome
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{aluno.nome}</p>
                      <Badge variant={badgeVariant} className="rounded-full">
                        {aluno.evolucao === 'positiva'
                          ? 'Positiva'
                          : aluno.evolucao === 'atencao'
                            ? 'Atenção'
                            : 'Estável'}
                      </Badge>
                    </div>
                    <p className="truncate text-sm text-muted-foreground">{aluno.diagnostico}</p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      Equipe principal: {equipe.map((profissional) => profissional.nome).join(', ') || 'Sem profissionais'}
                    </p>
                  </div>

                  <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              )
            })}
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl">Atalhos de demonstração</CardTitle>
              <CardDescription>Fluxos mais usados em apresentação do MVP.</CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group flex items-start gap-3 rounded-[24px] border border-border/70 bg-white/70 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:bg-primary/5"
                >
                  <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                    <action.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{action.label}</p>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl">Próximos acompanhamentos</CardTitle>
              <CardDescription>Agenda simulada montada a partir dos alunos ativos e equipe vinculada.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {proximosAcompanhamentos.map((item) => (
                <div key={`${item.alunoId}-${item.data}`} className="flex items-start gap-3 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[18px] bg-primary/10 text-primary">
                    <span className="text-sm font-semibold">{new Date(item.data).getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{item.aluno}</p>
                    <p className="truncate text-sm text-muted-foreground">{item.profissional}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(item.data).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'short',
                      })}{' '}
                      · {item.horario}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
