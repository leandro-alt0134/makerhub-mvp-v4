'use client'

import { Suspense, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { useData } from '@/lib/data-context'
import { useSession } from '@/lib/session-context'
import { dominiosAvaliacao, profissionais } from '@/lib/mock-data'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

function NovaAvaliacaoContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const alunoId = searchParams.get('aluno')

  const { alunos, addAvaliacao } = useData()
  const { role } = useSession()
  const profissionalPadrao = role === 'profissional' ? '1' : '4'

  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    alunoId: alunoId || '',
    profissionalId: profissionalPadrao,
    data: new Date().toISOString().split('T')[0],
    dominios: {
      comunicacao: 3,
      interacaoSocial: 3,
      comportamento: 3,
      autonomia: 3,
      coordenacaoMotora: 3,
      atencaoConcentracao: 3,
      aprendizagemCognicao: 3,
    },
    observacoes: '',
  })

  const mediaAtual = useMemo(() => {
    return (
      Object.values(formData.dominios).reduce((acc, value) => acc + value, 0) /
      Object.values(formData.dominios).length
    )
  }, [formData.dominios])

  const handleDominioChange = (key: string, value: number[]) => {
    setFormData((prev) => ({
      ...prev,
      dominios: {
        ...prev.dominios,
        [key]: value[0],
      },
    }))
  }

  const getScoreLabel = (score: number) => {
    const labels = ['', 'Muito abaixo', 'Abaixo', 'Adequado', 'Acima', 'Muito acima']
    return labels[score] || ''
  }

  const getScoreColor = (score: number) => {
    if (score <= 2) return 'text-destructive'
    if (score === 3) return 'text-amber-600'
    return 'text-emerald-600'
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!formData.alunoId) {
      toast.error('Selecione um aluno para continuar.')
      return
    }

    if (!formData.observacoes.trim()) {
      toast.error('Adicione um comentário qualitativo para enriquecer a simulação.')
      return
    }

    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 900))

    addAvaliacao({
      alunoId: formData.alunoId,
      profissionalId: formData.profissionalId,
      data: formData.data,
      dominios: formData.dominios,
      observacoes: formData.observacoes,
    })

    toast.success('Avaliação registrada com sucesso!')
    router.push(`/alunos/${formData.alunoId}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/avaliacoes">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Nova avaliação</h1>
          <p className="text-muted-foreground">Registre um novo acompanhamento com escala de 1 a 5 e observação clínica.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Contexto do registro</CardTitle>
              <CardDescription>Defina aluno, profissional e data da avaliação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="aluno">Aluno *</Label>
                <Select
                  value={formData.alunoId}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, alunoId: value }))}
                >
                  <SelectTrigger id="aluno">
                    <SelectValue placeholder="Selecione o aluno" />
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

              <div className="space-y-2">
                <Label htmlFor="profissional">Profissional</Label>
                <Select
                  value={formData.profissionalId}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, profissionalId: value }))}
                >
                  <SelectTrigger id="profissional">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {profissionais.map((profissional) => (
                      <SelectItem key={profissional.id} value={profissional.id}>
                        {profissional.nome} · {profissional.especialidade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="data">Data da avaliação *</Label>
                <Input
                  id="data"
                  type="date"
                  value={formData.data}
                  onChange={(event) => setFormData((prev) => ({ ...prev, data: event.target.value }))}
                  required
                />
              </div>

              <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4">
                <p className="text-sm text-muted-foreground">Média inicial do lançamento</p>
                <p className="mt-2 text-3xl font-semibold text-primary">{mediaAtual.toFixed(1)} / 5</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  A média é atualizada automaticamente conforme você ajusta os domínios.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Domínios de avaliação</CardTitle>
              <CardDescription>Use a escala de 1 a 5 para cada dimensão observada.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              {dominiosAvaliacao.map((dominio) => {
                const value = formData.dominios[dominio.key]
                return (
                  <div key={dominio.key} className="rounded-2xl border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{dominio.label}</p>
                        <p className={cn('text-sm font-medium', getScoreColor(value))}>
                          {getScoreLabel(value)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 rounded-full bg-primary/8 px-2 py-1 text-sm font-medium text-primary">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {value}
                      </div>
                    </div>

                    <Slider
                      value={[value]}
                      min={1}
                      max={5}
                      step={1}
                      className="mt-6"
                      onValueChange={(newValue) => handleDominioChange(dominio.key, newValue)}
                    />

                    <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                      <span>1</span>
                      <span>3</span>
                      <span>5</span>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Observações qualitativas</CardTitle>
            <CardDescription>
              Registre percepções clínicas, contexto da sessão e pontos de atenção para enriquecer o histórico.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              rows={6}
              placeholder="Ex.: O aluno apresentou melhor engajamento em atividades estruturadas, mas ainda exige mediação para iniciar interação social..."
              value={formData.observacoes}
              onChange={(event) => setFormData((prev) => ({ ...prev, observacoes: event.target.value }))}
            />

            <div className="flex flex-wrap justify-end gap-3">
              <Button type="button" variant="outline" asChild>
                <Link href={formData.alunoId ? `/alunos/${formData.alunoId}` : '/avaliacoes'}>Cancelar</Link>
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Salvando...
                  </span>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Salvar avaliação
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}

export default function NovaAvaliacaoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <NovaAvaliacaoContent />
    </Suspense>
  )
}
