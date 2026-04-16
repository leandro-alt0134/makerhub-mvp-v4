'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Calendar, ChevronDown, ChevronUp, Eye, Plus, Search } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useData } from '@/lib/data-context'
import { getProfissionalById } from '@/lib/data-utils'
import { dominiosAvaliacao, profissionais } from '@/lib/mock-data'

function AvaliacoesContent() {
  const searchParams = useSearchParams()
  const alunoFilter = searchParams.get('aluno')

  const { avaliacoes, alunos } = useData()
  const [search, setSearch] = useState('')
  const [profissionalFilter, setProfissionalFilter] = useState<string>('todos')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const sortedAvaliacoes = useMemo(
    () => [...avaliacoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()),
    [avaliacoes]
  )

  const filteredAvaliacoes = useMemo(() => {
    return sortedAvaliacoes.filter((avaliacao) => {
      const aluno = alunos.find((item) => item.id === avaliacao.alunoId)
      const query = search.trim().toLowerCase()
      const matchSearch =
        !query ||
        aluno?.nome.toLowerCase().includes(query) ||
        avaliacao.nome.toLowerCase().includes(query) ||
        avaliacao.descricao.toLowerCase().includes(query) ||
        avaliacao.observacoes.toLowerCase().includes(query) ||
        avaliacao.recomendacaoFamilia.toLowerCase().includes(query)
      const matchProfissional =
        profissionalFilter === 'todos' || avaliacao.profissionalId === profissionalFilter
      const matchAluno = !alunoFilter || avaliacao.alunoId === alunoFilter
      return Boolean(matchSearch && matchProfissional && matchAluno)
    })
  }, [alunoFilter, alunos, profissionalFilter, search, sortedAvaliacoes])

  const avaliacoesPorMes = useMemo(() => {
    const grupos: Record<string, typeof filteredAvaliacoes> = {}
    filteredAvaliacoes.forEach((avaliacao) => {
      const mes = new Date(avaliacao.data).toLocaleDateString('pt-BR', {
        month: 'long',
        year: 'numeric',
      })
      if (!grupos[mes]) grupos[mes] = []
      grupos[mes].push(avaliacao)
    })
    return grupos
  }, [filteredAvaliacoes])

  const alunoSelecionado = alunoFilter ? alunos.find((item) => item.id === alunoFilter) : null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            {alunoSelecionado ? `Avaliações de ${alunoSelecionado.nome}` : 'Avaliações'}
          </h1>
          <p className="text-muted-foreground">
            {alunoSelecionado
              ? 'Histórico completo das avaliações associadas ao aluno selecionado.'
              : 'Linha do tempo dos registros lançados no ambiente demonstrativo.'}
          </p>
        </div>

        <Button asChild>
          <Link href={`/avaliacoes/nova${alunoFilter ? `?aluno=${alunoFilter}` : ''}`}>
            <Plus className="mr-2 h-4 w-4" />
            Nova avaliação
          </Link>
        </Button>
      </div>

      {alunoSelecionado && (
        <Card className="border-primary/15 bg-primary/5">
          <CardContent className="flex items-center gap-4 p-4">
            <Avatar className="h-12 w-12 border">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {alunoSelecionado.nome
                  .split(' ')
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="font-medium">{alunoSelecionado.nome}</p>
              <p className="text-sm text-muted-foreground">
                {alunoSelecionado.idade} anos · {alunoSelecionado.nivelSuporte}
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/avaliacoes">Ver todas</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por aluno, nome da avaliação, descrição ou recomendação..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>

          <Select value={profissionalFilter} onValueChange={setProfissionalFilter}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Profissional" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os profissionais</SelectItem>
              {profissionais.map((profissional) => (
                <SelectItem key={profissional.id} value={profissional.id}>
                  {profissional.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {Object.keys(avaliacoesPorMes).length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-semibold">Nenhuma avaliação encontrada</h3>
            <p className="mt-1 text-muted-foreground">
              {search || profissionalFilter !== 'todos'
                ? 'Tente ajustar os filtros de busca.'
                : 'Comece registrando a primeira avaliação.'}
            </p>
            <Button className="mt-4" asChild>
              <Link href="/avaliacoes/nova">Registrar avaliação</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(avaliacoesPorMes).map(([mes, avaliacoesDoMes]) => (
            <div key={mes}>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Calendar className="h-4 w-4" />
                </div>
                <h2 className="text-lg font-semibold capitalize">{mes}</h2>
                <Badge variant="secondary">{avaliacoesDoMes.length} avaliações</Badge>
              </div>

              <div className="ml-4 space-y-4 border-l-2 border-border pl-6">
                {avaliacoesDoMes.map((avaliacao) => {
                  const aluno = alunos.find((item) => item.id === avaliacao.alunoId)
                  const profissional = getProfissionalById(avaliacao.profissionalId)
                  const isExpanded = expandedId === avaliacao.id
                  const media = Object.values(avaliacao.dominios).reduce((acc, value) => acc + value, 0) / 7

                  return (
                    <Collapsible
                      key={avaliacao.id}
                      open={isExpanded}
                      onOpenChange={() => setExpandedId(isExpanded ? null : avaliacao.id)}
                    >
                      <Card className="transition-shadow hover:shadow-md">
                        <CollapsibleTrigger asChild>
                          <CardHeader className="cursor-pointer pb-3">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-4">
                                <Avatar className="h-12 w-12 border">
                                  <AvatarFallback className="bg-primary/10 text-primary">
                                    {aluno?.nome
                                      .split(' ')
                                      .map((part) => part[0])
                                      .join('')
                                      .slice(0, 2)}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <CardTitle className="text-lg">{avaliacao.nome}</CardTitle>
                                  <CardDescription className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span>{aluno?.nome ?? 'Aluno removido'}</span>
                                      <span>·</span>
                                      <span>{new Date(avaliacao.data).toLocaleDateString('pt-BR')}</span>
                                      <span>·</span>
                                      <span>{profissional?.nome ?? 'Profissional não identificado'}</span>
                                    </div>
                                    <span className="block text-sm leading-relaxed">{avaliacao.descricao}</span>
                                  </CardDescription>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <div className="hidden text-right sm:block">
                                  <p className="text-sm text-muted-foreground">Média geral</p>
                                  <p className="text-lg font-semibold">{media.toFixed(1)}/5</p>
                                </div>
                                {isExpanded ? (
                                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                                ) : (
                                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                )}
                              </div>
                            </div>
                          </CardHeader>
                        </CollapsibleTrigger>

                        <CollapsibleContent>
                          <CardContent className="pt-0">
                            <div className="space-y-4 border-t pt-4">
                              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                                {dominiosAvaliacao.map((dominio) => (
                                  <div key={dominio.key} className="space-y-1">
                                    <div className="flex items-center justify-between text-sm">
                                      <span className="text-muted-foreground">{dominio.label}</span>
                                      <span className="font-medium">{avaliacao.dominios[dominio.key]}/5</span>
                                    </div>
                                    <Progress value={(avaliacao.dominios[dominio.key] / 5) * 100} className="h-2" />
                                  </div>
                                ))}
                              </div>

                              <div className="grid gap-4 xl:grid-cols-3">
                                <div className="rounded-2xl bg-muted/40 p-4 xl:col-span-1">
                                  <p className="text-sm font-medium">Descrição da avaliação</p>
                                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{avaliacao.descricao}</p>
                                </div>
                                <div className="rounded-2xl bg-muted/40 p-4 xl:col-span-1">
                                  <p className="text-sm font-medium">Observações qualitativas</p>
                                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{avaliacao.observacoes}</p>
                                </div>
                                <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4 xl:col-span-1">
                                  <p className="text-sm font-medium text-primary">Recomendação para a família</p>
                                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{avaliacao.recomendacaoFamilia || 'Nenhuma recomendação registrada nesta avaliação.'}</p>
                                </div>
                              </div>

                              <div className="flex justify-end">
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/alunos/${avaliacao.alunoId}`}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Ver perfil do aluno
                                  </Link>
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </CollapsibleContent>
                      </Card>
                    </Collapsible>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}


export default function AvaliacoesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <AvaliacoesContent />
    </Suspense>
  )
}
