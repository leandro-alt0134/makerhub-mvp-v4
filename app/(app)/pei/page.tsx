'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  AlertCircle,
  Check,
  Clock,
  Download,
  Edit3,
  FileText,
  History,
  Plus,
  Save,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useData } from '@/lib/data-context'
import {
  collectFamilyRecommendations,
  fromTextareaValue,
  generatePEISuggestion,
  getAlunoAvaliacoes,
  getAlunoPEI,
  getProfissionaisDoAluno,
  toTextareaValue,
} from '@/lib/data-utils'
import type { MetaCurtoPrazo, PEI } from '@/lib/mock-data'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type DraftState = {
  areasPrioritarias: string
  objetivosGerais: string
  estrategias: string
  indicadores: string
  recomendacoesFamilia: string
  observacoesGerais: string
  metasCurtoPrazo: MetaCurtoPrazo[]
}

function peiToDraft(pei?: PEI | null): DraftState {
  return {
    areasPrioritarias: pei ? toTextareaValue(pei.areasPrioritarias) : '',
    objetivosGerais: pei ? toTextareaValue(pei.objetivosGerais) : '',
    estrategias: pei ? toTextareaValue(pei.estrategias) : '',
    indicadores: pei ? toTextareaValue(pei.indicadores) : '',
    recomendacoesFamilia: pei ? toTextareaValue(pei.recomendacoesFamilia) : '',
    observacoesGerais: pei?.observacoesGerais ?? '',
    metasCurtoPrazo: pei?.metasCurtoPrazo?.map((meta) => ({ ...meta })) ?? [],
  }
}

function PEIContent() {
  const searchParams = useSearchParams()
  const alunoIdParam = searchParams.get('aluno')

  const { alunos, avaliacoes, peis, addPEI, savePEIRevision, approvePEI, restorePEIVersion } = useData()
  const [selectedAlunoId, setSelectedAlunoId] = useState(alunoIdParam || alunos[0]?.id || '')
  const [isEditing, setIsEditing] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [draft, setDraft] = useState<DraftState>(peiToDraft())

  const selectedAluno = alunos.find((aluno) => aluno.id === selectedAlunoId)
  const avaliacoesAluno = useMemo(() => getAlunoAvaliacoes(avaliacoes, selectedAlunoId), [avaliacoes, selectedAlunoId])
  const peiAtual = useMemo(() => getAlunoPEI(peis, selectedAlunoId), [peis, selectedAlunoId])
  const equipe = useMemo(() => (selectedAluno ? getProfissionaisDoAluno(selectedAluno) : []), [selectedAluno])
  const historicoOrdenado = useMemo(
    () => [...(peiAtual?.historicoVersoes ?? [])].sort((a, b) => b.versao - a.versao),
    [peiAtual]
  )
  const recomendacoesRecentesAvaliacoes = useMemo(
    () => collectFamilyRecommendations(avaliacoesAluno, 5),
    [avaliacoesAluno]
  )

  useEffect(() => {
    setDraft(peiToDraft(peiAtual))
    setIsEditing(false)
  }, [peiAtual, selectedAlunoId])

  const statusConfig = {
    rascunho: { label: 'Rascunho', icon: Edit3, color: 'bg-amber-500/10 text-amber-700 border-amber-500/20' },
    em_revisao: { label: 'Em revisão', icon: Clock, color: 'bg-blue-500/10 text-blue-700 border-blue-500/20' },
    aprovado: { label: 'Aprovado', icon: Check, color: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20' },
  }

  const convertDraftToPEIData = () => ({
    status: 'em_revisao' as const,
    dataAprovacao: undefined,
    areasPrioritarias: fromTextareaValue(draft.areasPrioritarias),
    objetivosGerais: fromTextareaValue(draft.objetivosGerais),
    metasCurtoPrazo: draft.metasCurtoPrazo.filter((meta) => meta.meta.trim()),
    estrategias: fromTextareaValue(draft.estrategias),
    indicadores: fromTextareaValue(draft.indicadores),
    recomendacoesFamilia: fromTextareaValue(draft.recomendacoesFamilia),
    observacoesGerais: draft.observacoesGerais.trim(),
  })

  const completionItems = peiAtual
    ? [
        peiAtual.areasPrioritarias.length > 0,
        peiAtual.objetivosGerais.length > 0,
        peiAtual.metasCurtoPrazo.length > 0,
        peiAtual.estrategias.length > 0,
        peiAtual.indicadores.length > 0,
        peiAtual.recomendacoesFamilia.length > 0,
      ]
    : []
  const completionScore = completionItems.length
    ? Math.round((completionItems.filter(Boolean).length / completionItems.length) * 100)
    : 0

  const handleGeneratePEI = async () => {
    if (!selectedAluno) return
    setIsGenerating(true)
    await new Promise((resolve) => setTimeout(resolve, 1800))

    const sugestao = generatePEISuggestion(selectedAluno, avaliacoesAluno)
    const newPEI = addPEI({
      ...sugestao,
      versao: 1,
    })

    setDraft(peiToDraft(newPEI))
    setIsGenerating(false)
    toast.success('Sugestão inicial de PEI gerada com sucesso!')
  }

  const handleSaveRevision = async () => {
    if (!selectedAluno) return

    const payload = convertDraftToPEIData()
    if (payload.areasPrioritarias.length === 0 || payload.objetivosGerais.length === 0) {
      toast.error('Preencha ao menos uma área prioritária e um objetivo geral.')
      return
    }

    if (payload.metasCurtoPrazo.length === 0) {
      toast.error('Adicione pelo menos uma meta de curto prazo.')
      return
    }

    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 700))
    const saved = savePEIRevision(selectedAluno.id, payload)
    setDraft(peiToDraft(saved))
    setIsEditing(false)
    setIsSaving(false)
    toast.success(`Nova versão do PEI salva (v${saved.versao}).`)
  }

  const handleApprove = async () => {
    if (!selectedAluno) return

    if (isEditing) {
      await handleSaveRevision()
    }

    approvePEI(selectedAluno.id)
    setShowApproveDialog(false)
    toast.success('PEI aprovado com sucesso!')
  }

  const handleGeneratePDF = async () => {
    if (!selectedAluno || !peiAtual) return
    setIsGeneratingPDF(true)

    try {
      const { generatePEIPDF } = await import('@/lib/generate-pei-pdf')
      const fileName = await generatePEIPDF({
        aluno: selectedAluno,
        pei: peiAtual,
        avaliacoes: avaliacoesAluno,
        profissionais: equipe,
      })
      toast.success(`PDF salvo localmente: ${fileName}`)
    } catch (error) {
      console.error(error)
      toast.error('Não foi possível gerar o PDF do PEI.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleRestoreVersion = (versao: number) => {
    if (!selectedAluno) return
    restorePEIVersion(selectedAluno.id, versao)
    toast.success(`Versão ${versao} restaurada como nova revisão.`)
  }

  const handleMetaChange = (index: number, key: keyof MetaCurtoPrazo, value: string) => {
    setDraft((prev) => ({
      ...prev,
      metasCurtoPrazo: prev.metasCurtoPrazo.map((meta, metaIndex) =>
        metaIndex === index ? { ...meta, [key]: value } : meta
      ),
    }))
  }

  const addMeta = () => {
    if (!isEditing) return
    setDraft((prev) => ({
      ...prev,
      metasCurtoPrazo: [...prev.metasCurtoPrazo, { meta: '', prazo: '8 semanas', status: 'pendente' }],
    }))
  }

  const removeMeta = (index: number) => {
    if (!isEditing) return
    setDraft((prev) => ({
      ...prev,
      metasCurtoPrazo: prev.metasCurtoPrazo.filter((_, metaIndex) => metaIndex !== index),
    }))
  }

  const latestStatusConfig = peiAtual ? statusConfig[peiAtual.status] : statusConfig.rascunho

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[32px] border-primary/15 bg-[radial-gradient(circle_at_top_left,rgba(13,59,102,0.16),transparent_34%),linear-gradient(145deg,rgba(255,255,255,0.98),rgba(245,239,216,0.82))] shadow-[0_30px_80px_-45px_rgba(13,59,102,0.55)]">
        <CardContent className="p-6 md:p-8">
          <div className="grid gap-6 xl:grid-cols-[1.22fr_0.95fr]">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-full bg-[#0D3B66] px-3 py-1 text-white hover:bg-[#0D3B66]">
                  PEI premium
                </Badge>
                <Badge variant="outline" className="rounded-full border-primary/15 bg-white/70 px-3 py-1 text-primary">
                  Edição, aprovação e PDF local
                </Badge>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                  Plano Educacional Individualizado.
                </h1>
                <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base">
                  Sugestão assistida, revisão profissional, versionamento, aprovação e exportação local em um fluxo visual mais maduro e institucional.
                </p>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border-4 border-white/70 shadow-sm">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                      {selectedAluno
                        ? selectedAluno.nome
                            .split(' ')
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)
                        : '—'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-xl font-semibold">{selectedAluno?.nome ?? 'Selecione um aluno'}</p>
                    {selectedAluno ? (
                      <p className="text-muted-foreground">
                        {selectedAluno.idade} anos · {selectedAluno.nivelSuporte}
                      </p>
                    ) : null}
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

              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Versão ativa</p>
                  <p className="mt-3 text-3xl font-semibold">{peiAtual?.versao ?? 0}</p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Completude</p>
                  <p className="mt-3 text-3xl font-semibold">{completionScore}%</p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Avaliações base</p>
                  <p className="mt-3 text-3xl font-semibold">{avaliacoesAluno.length}</p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Histórico</p>
                  <p className="mt-3 text-3xl font-semibold">{historicoOrdenado.length}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/70 bg-[#0D3B66] p-6 text-white shadow-[0_20px_60px_-35px_rgba(13,59,102,0.85)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/70">Estado do plano</p>
                  <p className="mt-2 text-lg font-semibold">Pronto para revisão profissional</p>
                </div>
                {peiAtual ? (
                  <div className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium', latestStatusConfig.color)}>
                    {(() => {
                      const Icon = latestStatusConfig.icon
                      return <Icon className="h-3.5 w-3.5" />
                    })()}
                    {latestStatusConfig.label}
                  </div>
                ) : null}
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-white/70">Estrutura preenchida</span>
                    <span className="font-medium">{completionScore}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10">
                    <div className="h-2 rounded-full bg-[#F7B731]" style={{ width: `${completionScore}%` }} />
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
                  <p className="text-sm text-white/65">Orientação visual</p>
                  <p className="mt-2 text-sm leading-7 text-white/82">
                    O plano deve ser lido como apoio à decisão profissional. Revise os blocos essenciais, salve novas versões e formalize a aprovação apenas quando o conteúdo estiver maduro.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedAluno && (
        <>
          <Card className="rounded-[28px] border-amber-500/25 bg-amber-500/5 shadow-[0_20px_50px_-45px_rgba(247,183,49,0.55)]">
            <CardContent className="flex items-start gap-3 p-4">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-medium text-amber-800">PEI como apoio à decisão profissional</p>
                <p className="text-sm leading-6 text-amber-700">
                  A sugestão automatizada serve como ponto de partida. O profissional pode revisar, editar, versionar e aprovar o plano antes de utilizá-lo com equipe e responsáveis.
                </p>
              </div>
            </CardContent>
          </Card>

          {!peiAtual ? (
            <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
              <CardContent className="grid gap-8 p-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
                <div className="space-y-5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-primary/10 text-primary">
                    <FileText className="h-8 w-8" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-semibold">Nenhum PEI gerado para este aluno</h3>
                    <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
                      {avaliacoesAluno.length === 0
                        ? 'Registre avaliações do aluno antes de gerar uma proposta inicial.'
                        : 'Use as avaliações já registradas para montar uma sugestão inicial de PEI e avançar para a revisão manual.'}
                    </p>
                  </div>

                  <Button
                    size="lg"
                    className="rounded-full px-6"
                    onClick={handleGeneratePEI}
                    disabled={avaliacoesAluno.length === 0 || isGenerating}
                  >
                    {isGenerating ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Gerando sugestão...
                      </span>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-5 w-5" />
                        Gerar sugestão de PEI
                      </>
                    )}
                  </Button>
                </div>

                <div className="grid gap-4">
                  <div className="rounded-[26px] border border-primary/10 bg-primary/5 p-5">
                    <p className="text-sm font-medium text-primary">Avaliações consideradas</p>
                    <p className="mt-2 text-3xl font-semibold text-foreground">{avaliacoesAluno.length}</p>
                    <p className="mt-2 text-sm text-muted-foreground">Quanto maior a base, melhor a qualidade da sugestão inicial.</p>
                  </div>
                  <div className="rounded-[26px] border border-border/70 bg-muted/20 p-5">
                    <p className="text-sm font-medium text-foreground">Checklist de prontidão</p>
                    <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                      <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-white/70 px-4 py-3">
                        <span>Avaliações lançadas</span>
                        <Badge variant={avaliacoesAluno.length > 0 ? 'default' : 'secondary'} className="rounded-full">
                          {avaliacoesAluno.length > 0 ? 'Pronto' : 'Pendente'}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-white/70 px-4 py-3">
                        <span>Revisão profissional</span>
                        <Badge variant="outline" className="rounded-full">Após geração</Badge>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-white/70 px-4 py-3">
                        <span>PDF local</span>
                        <Badge variant="outline" className="rounded-full">Disponível após gerar</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                <CardContent className="flex flex-col gap-6 p-6 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16 border border-primary/10">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                        {selectedAluno.nome
                          .split(' ')
                          .map((part) => part[0])
                          .join('')
                          .slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-xl font-semibold">{selectedAluno.nome}</h2>
                        <div className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium', latestStatusConfig.color)}>
                          {(() => {
                            const Icon = latestStatusConfig.icon
                            return <Icon className="h-3.5 w-3.5" />
                          })()}
                          {latestStatusConfig.label}
                        </div>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Versão {peiAtual.versao} · gerado em {new Date(peiAtual.dataGeracao).toLocaleDateString('pt-BR')}
                        {peiAtual.dataAprovacao
                          ? ` · aprovado em ${new Date(peiAtual.dataAprovacao).toLocaleDateString('pt-BR')}`
                          : ''}
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {avaliacoesAluno.length} avaliações consideradas · {equipe.length} profissionais vinculados
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant={isEditing ? 'default' : 'outline'}
                      className="rounded-full"
                      onClick={() => {
                        if (isEditing) {
                          handleSaveRevision()
                        } else {
                          setDraft(peiToDraft(peiAtual))
                          setIsEditing(true)
                        }
                      }}
                      disabled={isSaving}
                    >
                      {isSaving ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          Salvando...
                        </span>
                      ) : isEditing ? (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Salvar versão
                        </>
                      ) : (
                        <>
                          <Edit3 className="mr-2 h-4 w-4" />
                          Editar PEI
                        </>
                      )}
                    </Button>

                    <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
                      <DialogTrigger asChild>
                        <Button className="rounded-full" disabled={isGeneratingPDF}>
                          <Check className="mr-2 h-4 w-4" />
                          Aprovar PEI
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Confirmar aprovação</DialogTitle>
                          <DialogDescription>
                            O plano será marcado como versão oficial do acompanhamento deste aluno. Você ainda poderá gerar novas versões futuramente.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
                            Cancelar
                          </Button>
                          <Button onClick={handleApprove}>
                            <Check className="mr-2 h-4 w-4" />
                            Confirmar aprovação
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Button variant="outline" className="rounded-full" onClick={handleGeneratePDF} disabled={isGeneratingPDF}>
                      {isGeneratingPDF ? (
                        <>
                          <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          Gerando...
                        </>
                      ) : (
                        <>
                          <Download className="mr-2 h-4 w-4" />
                          Salvar PDF
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="visao-geral" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3 rounded-full bg-white/90 p-1 shadow-sm md:w-fit">
                  <TabsTrigger value="visao-geral" className="rounded-full px-5">Visão geral</TabsTrigger>
                  <TabsTrigger value="edicao" className="rounded-full px-5">Edição e aprovação</TabsTrigger>
                  <TabsTrigger value="historico" className="rounded-full px-5">Histórico</TabsTrigger>
                </TabsList>

                <TabsContent value="visao-geral" className="space-y-6">
                  <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
                    <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-xl">
                          <Target className="h-5 w-5 text-primary" />
                          Áreas prioritárias
                        </CardTitle>
                        <CardDescription>Campos centrais para orientar o foco da intervenção.</CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-wrap gap-2">
                        {peiAtual.areasPrioritarias.map((area) => (
                          <Badge key={area} variant="secondary" className="rounded-full border border-primary/10 bg-primary/5 px-3 py-1.5 text-primary">
                            {area}
                          </Badge>
                        ))}
                      </CardContent>
                    </Card>

                    <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-xl">Objetivos gerais</CardTitle>
                        <CardDescription>Direcionadores principais da intervenção.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {peiAtual.objetivosGerais.map((objetivo, index) => (
                          <div key={objetivo} className="rounded-[22px] border border-border/70 bg-muted/20 p-4 text-sm leading-6">
                            <span className="mr-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">#{index + 1}</span>
                            {objetivo}
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-xl">Metas de curto prazo</CardTitle>
                      <CardDescription>Status atual das metas planejadas.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 xl:grid-cols-2">
                      {peiAtual.metasCurtoPrazo.map((meta, index) => {
                        const progress = meta.status === 'concluida' ? 100 : meta.status === 'em_andamento' ? 60 : 20
                        return (
                          <div key={`${meta.meta}-${index}`} className="rounded-[24px] border border-border/70 bg-white/70 p-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <p className="font-medium">{meta.meta}</p>
                                <p className="text-sm text-muted-foreground">Prazo: {meta.prazo}</p>
                              </div>
                              <Badge variant={meta.status === 'concluida' ? 'default' : meta.status === 'em_andamento' ? 'secondary' : 'outline'} className="rounded-full">
                                {meta.status === 'concluida'
                                  ? 'Concluída'
                                  : meta.status === 'em_andamento'
                                    ? 'Em andamento'
                                    : 'Pendente'}
                              </Badge>
                            </div>
                            <Progress value={progress} className="mt-4 h-2" />
                          </div>
                        )
                      })}
                    </CardContent>
                  </Card>

                  <div className="grid gap-6 xl:grid-cols-2">
                    <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-xl">Estratégias sugeridas</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {peiAtual.estrategias.map((estrategia, index) => (
                          <div key={`${estrategia}-${index}`} className="flex gap-3 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                              {index + 1}
                            </div>
                            <p className="text-sm leading-6">{estrategia}</p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                    <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-xl">Indicadores de acompanhamento</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {peiAtual.indicadores.map((indicador, index) => (
                          <div key={`${indicador}-${index}`} className="rounded-[24px] border border-border/70 bg-muted/20 p-4 text-sm leading-6">
                            <span className="mr-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">KPI {index + 1}</span>
                            {indicador}
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                    <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-xl">Recomendações para a família no PEI</CardTitle>
                        <CardDescription>Orientações consolidadas para apoio fora do ambiente terapêutico.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {peiAtual.recomendacoesFamilia.length > 0 ? (
                          peiAtual.recomendacoesFamilia.map((recomendacao, index) => (
                            <div key={`${recomendacao}-${index}`} className="rounded-[24px] border border-primary/10 bg-primary/5 p-4 text-sm leading-6 text-muted-foreground">
                              <span className="mr-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Família {index + 1}</span>
                              {recomendacao}
                            </div>
                          ))
                        ) : (
                          <div className="rounded-[24px] border border-dashed p-5 text-sm text-muted-foreground">
                            Nenhuma recomendação para a família foi incorporada ao PEI desta versão.
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-xl">Referência nas avaliações</CardTitle>
                        <CardDescription>Últimas recomendações que chegaram pelo registro avaliativo.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {recomendacoesRecentesAvaliacoes.length > 0 ? (
                          recomendacoesRecentesAvaliacoes.map((recomendacao, index) => (
                            <div key={`${recomendacao}-${index}`} className="rounded-[24px] border border-border/70 bg-muted/20 p-4 text-sm leading-6">
                              <span className="mr-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Avaliação {index + 1}</span>
                              {recomendacao}
                            </div>
                          ))
                        ) : (
                          <div className="rounded-[24px] border border-dashed p-5 text-sm text-muted-foreground">
                            As avaliações ainda não possuem recomendações para a família.
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-xl">Observações gerais</CardTitle>
                      <CardDescription>Síntese do momento clínico e pontos de alinhamento.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="rounded-[24px] border border-primary/10 bg-primary/5 p-5">
                        <p className="text-sm leading-7 text-muted-foreground">
                          {peiAtual.observacoesGerais || 'Sem observações adicionais nesta versão.'}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="edicao" className="space-y-6">
                  <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-xl">Edição manual do PEI</CardTitle>
                      <CardDescription>
                        Ajuste os blocos abaixo, salve uma nova versão e siga para aprovação quando estiver pronto.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="rounded-[24px] border border-primary/10 bg-primary/5 p-4">
                        <p className="text-sm leading-6 text-muted-foreground">
                          {isEditing
                            ? 'Você está em modo de edição. Ajuste os campos, revise as metas e salve uma nova versão.'
                            : 'Os campos abaixo ficam habilitados ao clicar em “Editar PEI”. Isso ajuda a demonstrar com clareza a passagem do modo leitura para o modo revisão.'}
                        </p>
                      </div>

                      <div className="grid gap-6 xl:grid-cols-2">
                        <div className="space-y-2 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                          <Label htmlFor="areas">Áreas prioritárias</Label>
                          <Textarea
                            id="areas"
                            rows={6}
                            disabled={!isEditing}
                            value={draft.areasPrioritarias}
                            onChange={(event) => setDraft((prev) => ({ ...prev, areasPrioritarias: event.target.value }))}
                            placeholder="Uma área por linha"
                            className="bg-white/90"
                          />
                        </div>

                        <div className="space-y-2 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                          <Label htmlFor="objetivos">Objetivos gerais</Label>
                          <Textarea
                            id="objetivos"
                            rows={6}
                            disabled={!isEditing}
                            value={draft.objetivosGerais}
                            onChange={(event) => setDraft((prev) => ({ ...prev, objetivosGerais: event.target.value }))}
                            placeholder="Um objetivo por linha"
                            className="bg-white/90"
                          />
                        </div>
                      </div>

                      <div className="grid gap-6 xl:grid-cols-2">
                        <div className="space-y-2 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                          <Label htmlFor="estrategias">Estratégias</Label>
                          <Textarea
                            id="estrategias"
                            rows={6}
                            disabled={!isEditing}
                            value={draft.estrategias}
                            onChange={(event) => setDraft((prev) => ({ ...prev, estrategias: event.target.value }))}
                            placeholder="Uma estratégia por linha"
                            className="bg-white/90"
                          />
                        </div>

                        <div className="space-y-2 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                          <Label htmlFor="indicadores">Indicadores</Label>
                          <Textarea
                            id="indicadores"
                            rows={6}
                            disabled={!isEditing}
                            value={draft.indicadores}
                            onChange={(event) => setDraft((prev) => ({ ...prev, indicadores: event.target.value }))}
                            placeholder="Um indicador por linha"
                            className="bg-white/90"
                          />
                        </div>
                      </div>

                      <div className="space-y-3 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                        <div className="flex items-center justify-between">
                          <Label>Metas de curto prazo</Label>
                          <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={addMeta} disabled={!isEditing}>
                            <Plus className="mr-2 h-4 w-4" />
                            Adicionar meta
                          </Button>
                        </div>

                        <div className="space-y-3">
                          {draft.metasCurtoPrazo.map((meta, index) => (
                            <div key={index} className="grid gap-3 rounded-[22px] border border-border/70 bg-white/90 p-4 xl:grid-cols-[1.3fr_0.42fr_0.42fr_auto]">
                              <Input
                                disabled={!isEditing}
                                value={meta.meta}
                                onChange={(event) => handleMetaChange(index, 'meta', event.target.value)}
                                placeholder="Descrição da meta"
                              />
                              <Input
                                disabled={!isEditing}
                                value={meta.prazo}
                                onChange={(event) => handleMetaChange(index, 'prazo', event.target.value)}
                                placeholder="Prazo"
                              />
                              <Select
                                value={meta.status}
                                disabled={!isEditing}
                                onValueChange={(value) => handleMetaChange(index, 'status', value)}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pendente">Pendente</SelectItem>
                                  <SelectItem value="em_andamento">Em andamento</SelectItem>
                                  <SelectItem value="concluida">Concluída</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button type="button" variant="ghost" size="icon" onClick={() => removeMeta(index)} disabled={!isEditing}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                        <Label htmlFor="recomendacoesFamilia">Recomendações para a família</Label>
                        <Textarea
                          id="recomendacoesFamilia"
                          rows={5}
                          disabled={!isEditing}
                          value={draft.recomendacoesFamilia}
                          onChange={(event) => setDraft((prev) => ({ ...prev, recomendacoesFamilia: event.target.value }))}
                          placeholder="Uma recomendação por linha"
                          className="bg-white/90"
                        />
                        <p className="text-xs leading-6 text-muted-foreground">
                          Este bloco é alimentado pelas avaliações e pode ser refinado manualmente para a versão atual do PEI.
                        </p>
                      </div>

                      <div className="space-y-2 rounded-[24px] border border-border/70 bg-muted/20 p-4">
                        <Label htmlFor="observacoes">Observações gerais</Label>
                        <Textarea
                          id="observacoes"
                          rows={5}
                          disabled={!isEditing}
                          value={draft.observacoesGerais}
                          onChange={(event) => setDraft((prev) => ({ ...prev, observacoesGerais: event.target.value }))}
                          placeholder="Síntese clínica, acordos com a família, notas da equipe..."
                          className="bg-white/90"
                        />
                      </div>

                      <div className="flex flex-wrap justify-end gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => {
                            setDraft(peiToDraft(peiAtual))
                            setIsEditing(false)
                          }}
                        >
                          Cancelar alterações
                        </Button>
                        <Button type="button" className="rounded-full" onClick={handleSaveRevision} disabled={!isEditing || isSaving}>
                          {isSaving ? (
                            <span className="flex items-center gap-2">
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              Salvando...
                            </span>
                          ) : (
                            <>
                              <Save className="mr-2 h-4 w-4" />
                              Salvar nova versão
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="historico" className="space-y-6">
                  <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-xl">Versão atual</CardTitle>
                      <CardDescription>A versão mais recente permanece ativa como base do acompanhamento.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="rounded-[24px] border border-primary/10 bg-primary/5 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-medium">Versão {peiAtual.versao}</p>
                            <p className="text-sm text-muted-foreground">
                              {peiAtual.status.replace('_', ' ')} · {new Date(peiAtual.dataGeracao).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                          <Badge className="rounded-full">{peiAtual.status.replace('_', ' ')}</Badge>
                        </div>
                        <p className="mt-3 text-sm leading-7 text-muted-foreground">
                          {peiAtual.observacoesGerais || 'Sem observações adicionais nesta versão.'}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="rounded-[30px] border-primary/10 bg-white/90 shadow-[0_24px_70px_-45px_rgba(13,59,102,0.45)] backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-xl">Histórico de versões</CardTitle>
                      <CardDescription>Snapshots anteriores do plano para rastreabilidade da revisão.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {historicoOrdenado.length === 0 ? (
                        <div className="rounded-[24px] border border-dashed p-6 text-sm text-muted-foreground">
                          Ainda não há versões anteriores registradas.
                        </div>
                      ) : (
                        historicoOrdenado.map((version, index) => (
                          <div key={`${version.versao}-${version.data}`} className="relative rounded-[24px] border border-border/70 bg-white/80 p-5">
                            {index !== historicoOrdenado.length - 1 ? (
                              <span className="absolute left-[1.6rem] top-[4.5rem] h-[calc(100%-2rem)] w-px bg-border" />
                            ) : null}
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                              <div className="flex gap-4">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                  <History className="h-4 w-4" />
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="font-medium">Versão {version.versao}</p>
                                    <Badge variant="outline" className="rounded-full">{version.status.replace('_', ' ')}</Badge>
                                  </div>
                                  <p className="mt-1 text-sm text-muted-foreground">
                                    Snapshot de {new Date(version.data).toLocaleDateString('pt-BR')}
                                  </p>
                                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    {version.resumo || 'Sem resumo registrado.'}
                                  </p>
                                </div>
                              </div>
                              <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => handleRestoreVersion(version.versao)}>
                                <History className="mr-2 h-4 w-4" />
                                Restaurar como nova versão
                              </Button>
                            </div>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </>
          )}
        </>
      )}
    </div>
  )
}

export default function PEIPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <PEIContent />
    </Suspense>
  )
}
