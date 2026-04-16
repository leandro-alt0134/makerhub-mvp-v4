'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Save, X, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { useData } from '@/lib/data-context'
import { profissionais, type Aluno } from '@/lib/mock-data'
import { toast } from 'sonner'

export default function EditarAlunoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { alunos, updateAluno } = useData()
  const [isLoading, setIsLoading] = useState(false)

  const aluno = alunos.find(a => a.id === id)

  const [formData, setFormData] = useState({
    nome: '',
    dataNascimento: '',
    diagnostico: '',
    nivelSuporte: '' as Aluno['nivelSuporte'] | '',
    responsaveis: [''],
    profissionaisSelecionados: [] as string[],
    dataInicio: '',
  })

  useEffect(() => {
    if (aluno) {
      setFormData({
        nome: aluno.nome,
        dataNascimento: aluno.dataNascimento,
        diagnostico: aluno.diagnostico,
        nivelSuporte: aluno.nivelSuporte,
        responsaveis: aluno.responsaveis.length > 0 ? aluno.responsaveis : [''],
        profissionaisSelecionados: aluno.profissionais,
        dataInicio: aluno.dataInicio,
      })
    }
  }, [aluno])

  if (!aluno) {
    notFound()
  }

  const calculateAge = (birthDate: string): number => {
    if (!birthDate) return 0
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age
  }

  const handleAddResponsavel = () => {
    setFormData(prev => ({
      ...prev,
      responsaveis: [...prev.responsaveis, ''],
    }))
  }

  const handleRemoveResponsavel = (index: number) => {
    setFormData(prev => ({
      ...prev,
      responsaveis: prev.responsaveis.filter((_, i) => i !== index),
    }))
  }

  const handleResponsavelChange = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      responsaveis: prev.responsaveis.map((r, i) => (i === index ? value : r)),
    }))
  }

  const handleProfissionalToggle = (profissionalId: string) => {
    setFormData(prev => ({
      ...prev,
      profissionaisSelecionados: prev.profissionaisSelecionados.includes(profissionalId)
        ? prev.profissionaisSelecionados.filter(id => id !== profissionalId)
        : [...prev.profissionaisSelecionados, profissionalId],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    await new Promise(resolve => setTimeout(resolve, 1000))

    updateAluno(id, {
      nome: formData.nome,
      dataNascimento: formData.dataNascimento,
      idade: calculateAge(formData.dataNascimento),
      diagnostico: formData.diagnostico,
      nivelSuporte: formData.nivelSuporte as Aluno['nivelSuporte'],
      responsaveis: formData.responsaveis.filter(r => r.trim() !== ''),
      profissionais: formData.profissionaisSelecionados,
      dataInicio: formData.dataInicio,
    })

    toast.success('Aluno atualizado com sucesso!')
    router.push(`/alunos/${id}`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/alunos/${id}`}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">Editar Aluno</h1>
          <p className="text-muted-foreground">Atualize as informações de {aluno.nome}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Dados Pessoais */}
          <Card>
            <CardHeader>
              <CardTitle>Dados Pessoais</CardTitle>
              <CardDescription>Informações básicas do aluno</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome Completo *</Label>
                <Input
                  id="nome"
                  placeholder="Nome do aluno"
                  value={formData.nome}
                  onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="dataNascimento">Data de Nascimento *</Label>
                  <Input
                    id="dataNascimento"
                    type="date"
                    value={formData.dataNascimento}
                    onChange={(e) => setFormData(prev => ({ ...prev, dataNascimento: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Idade</Label>
                  <Input
                    value={formData.dataNascimento ? `${calculateAge(formData.dataNascimento)} anos` : '-'}
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nivelSuporte">Nível de Suporte *</Label>
                <Select
                  value={formData.nivelSuporte}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, nivelSuporte: value as Aluno['nivelSuporte'] }))}
                  required
                >
                  <SelectTrigger id="nivelSuporte">
                    <SelectValue placeholder="Selecione o nível" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Nível 1">Nível 1 - Requer apoio</SelectItem>
                    <SelectItem value="Nível 2">Nível 2 - Requer apoio substancial</SelectItem>
                    <SelectItem value="Nível 3">Nível 3 - Requer apoio muito substancial</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="diagnostico">Diagnóstico / Observações Clínicas</Label>
                <Textarea
                  id="diagnostico"
                  placeholder="Descreva o diagnóstico e observações relevantes"
                  value={formData.diagnostico}
                  onChange={(e) => setFormData(prev => ({ ...prev, diagnostico: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dataInicio">Data de Início do Acompanhamento *</Label>
                <Input
                  id="dataInicio"
                  type="date"
                  value={formData.dataInicio}
                  onChange={(e) => setFormData(prev => ({ ...prev, dataInicio: e.target.value }))}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Responsáveis e Profissionais */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Responsáveis</CardTitle>
                    <CardDescription>Familiares ou responsáveis legais</CardDescription>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddResponsavel}>
                    <Plus className="h-4 w-4 mr-1" />
                    Adicionar
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {formData.responsaveis.map((responsavel, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder="Nome do responsável (ex: Maria Silva - Mãe)"
                      value={responsavel}
                      onChange={(e) => handleResponsavelChange(index, e.target.value)}
                    />
                    {formData.responsaveis.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-destructive hover:text-destructive"
                        onClick={() => handleRemoveResponsavel(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Profissionais Vinculados</CardTitle>
                <CardDescription>Selecione os profissionais que acompanham o aluno</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {profissionais.map((prof) => (
                    <div
                      key={prof.id}
                      className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                    >
                      <Checkbox
                        id={`prof-${prof.id}`}
                        checked={formData.profissionaisSelecionados.includes(prof.id)}
                        onCheckedChange={() => handleProfissionalToggle(prof.id)}
                      />
                      <Label
                        htmlFor={`prof-${prof.id}`}
                        className="flex-1 cursor-pointer"
                      >
                        <p className="font-medium">{prof.nome}</p>
                        <p className="text-sm text-muted-foreground">{prof.especialidade}</p>
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <Button type="button" variant="outline" asChild>
            <Link href={`/alunos/${id}`}>
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Link>
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Salvando...
              </span>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Salvar Alterações
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
