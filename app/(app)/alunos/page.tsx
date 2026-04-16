'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, FileText, MoreHorizontal, Plus, Search } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useData } from '@/lib/data-context'
import { getProfissionaisDoAluno } from '@/lib/data-utils'

function AlunosContent() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') ?? ''

  const { alunos } = useData()
  const [search, setSearch] = useState(query)
  const [nivelFilter, setNivelFilter] = useState<string>('todos')
  const [evolucaoFilter, setEvolucaoFilter] = useState<string>('todos')

  useEffect(() => {
    setSearch(query)
  }, [query])

  const filteredAlunos = useMemo(() => {
    return alunos.filter((aluno) => {
      const queryNormalized = search.trim().toLowerCase()
      const matchSearch =
        !queryNormalized ||
        aluno.nome.toLowerCase().includes(queryNormalized) ||
        aluno.diagnostico.toLowerCase().includes(queryNormalized) ||
        aluno.responsaveis.some((responsavel) => responsavel.toLowerCase().includes(queryNormalized))
      const matchNivel = nivelFilter === 'todos' || aluno.nivelSuporte === nivelFilter
      const matchEvolucao = evolucaoFilter === 'todos' || aluno.evolucao === evolucaoFilter
      return matchSearch && matchNivel && matchEvolucao
    })
  }, [alunos, evolucaoFilter, nivelFilter, search])

  const summary = {
    total: filteredAlunos.length,
    positivos: filteredAlunos.filter((aluno) => aluno.evolucao === 'positiva').length,
    atencao: filteredAlunos.filter((aluno) => aluno.evolucao === 'atencao').length,
  }

  const evolucaoConfig = {
    positiva: { label: 'Evolução positiva', variant: 'default' as const },
    estavel: { label: 'Estável', variant: 'secondary' as const },
    atencao: { label: 'Atenção', variant: 'destructive' as const },
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Alunos</h1>
          <p className="text-muted-foreground">
            Gerencie alunos, acompanhe sinais de evolução e navegue rapidamente para avaliações e PEI.
          </p>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link href="/pei">Revisar PEIs</Link>
          </Button>
          <Button asChild>
            <Link href="/alunos/novo">
              <Plus className="mr-2 h-4 w-4" />
              Novo aluno
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Alunos na seleção atual</p>
            <p className="mt-2 text-3xl font-semibold">{summary.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Com evolução positiva</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-600">{summary.positivos}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Em atenção</p>
            <p className="mt-2 text-3xl font-semibold text-red-600">{summary.atencao}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por aluno, responsável ou diagnóstico..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Select value={nivelFilter} onValueChange={setNivelFilter}>
              <SelectTrigger className="w-[170px]">
                <SelectValue placeholder="Nível de suporte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os níveis</SelectItem>
                <SelectItem value="Nível 1">Nível 1</SelectItem>
                <SelectItem value="Nível 2">Nível 2</SelectItem>
                <SelectItem value="Nível 3">Nível 3</SelectItem>
              </SelectContent>
            </Select>

            <Select value={evolucaoFilter} onValueChange={setEvolucaoFilter}>
              <SelectTrigger className="w-[170px]">
                <SelectValue placeholder="Situação evolutiva" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas as situações</SelectItem>
                <SelectItem value="positiva">Positiva</SelectItem>
                <SelectItem value="estavel">Estável</SelectItem>
                <SelectItem value="atencao">Atenção</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[320px]">Aluno</TableHead>
                <TableHead>Idade</TableHead>
                <TableHead>Nível</TableHead>
                <TableHead>Profissionais</TableHead>
                <TableHead>Última avaliação</TableHead>
                <TableHead>Evolução</TableHead>
                <TableHead className="w-[56px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlunos.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-40 text-center">
                    <div className="space-y-1 text-muted-foreground">
                      <p className="font-medium text-foreground">Nenhum aluno encontrado</p>
                      <p className="text-sm">Ajuste os filtros ou limpe a busca para voltar ao conjunto completo.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAlunos.map((aluno) => {
                  const profissionais = getProfissionaisDoAluno(aluno)
                  const config = evolucaoConfig[aluno.evolucao ?? 'estavel']

                  return (
                    <TableRow key={aluno.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border">
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {aluno.nome
                                .split(' ')
                                .map((part) => part[0])
                                .join('')
                                .slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-medium">{aluno.nome}</p>
                            <p className="truncate text-sm text-muted-foreground">{aluno.diagnostico}</p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>{aluno.idade} anos</TableCell>
                      <TableCell>
                        <Badge variant="outline">{aluno.nivelSuporte}</Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {profissionais.slice(0, 2).map((profissional) => (
                            <span key={profissional.id} className="text-sm">
                              {profissional.nome}
                            </span>
                          ))}
                          {profissionais.length > 2 && (
                            <span className="text-xs text-muted-foreground">+{profissionais.length - 2} profissionais</span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        {aluno.ultimaAvaliacao ? (
                          <span>{new Date(aluno.ultimaAvaliacao).toLocaleDateString('pt-BR')}</span>
                        ) : (
                          <span className="text-muted-foreground">Sem avaliação</span>
                        )}
                      </TableCell>

                      <TableCell>
                        <Badge variant={config.variant}>{config.label}</Badge>
                      </TableCell>

                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Abrir ações</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                              <Link href={`/alunos/${aluno.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Ver perfil
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/avaliacoes/nova?aluno=${aluno.id}`}>
                                <FileText className="mr-2 h-4 w-4" />
                                Nova avaliação
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/pei?aluno=${aluno.id}`}>Abrir PEI</Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}


export default function AlunosPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <AlunosContent />
    </Suspense>
  )
}
