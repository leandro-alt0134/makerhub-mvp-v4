'use client'

import { useState } from 'react'
import { Bell, Database, Palette, RotateCcw, Save, Shield, User } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useData } from '@/lib/data-context'
import { useSession } from '@/lib/session-context'
import { toast } from 'sonner'

export default function ConfiguracoesPage() {
  const { profile, notifications, updateProfile, updateNotifications, appearance, setAppearance, role, resetSession } = useSession()
  const { resetDemoData } = useData()
  const [isLoading, setIsLoading] = useState(false)
  const [localProfile, setLocalProfile] = useState({
    nome: profile.nome,
    email: profile.email,
    cargo: profile.cargo,
    registro: profile.registro ?? '',
  })

  const handleSaveProfile = async () => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 700))
    updateProfile(localProfile)
    setIsLoading(false)
    toast.success('Perfil demonstrativo atualizado com sucesso!')
  }

  const handleSaveNotifications = async () => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsLoading(false)
    toast.success('Preferências de notificação salvas no navegador.')
  }

  const handleResetDemo = () => {
    resetDemoData()
    resetSession()
    toast.success('Ambiente demonstrativo reiniciado.')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Configurações</h1>
        <p className="text-muted-foreground">
          Ajuste o perfil demonstrativo, notificações e preferências salvas localmente.
        </p>
      </div>

      <Tabs defaultValue="perfil" className="space-y-6">
        <TabsList>
          <TabsTrigger value="perfil" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Perfil
          </TabsTrigger>
          <TabsTrigger value="notificacoes" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notificações
          </TabsTrigger>
          <TabsTrigger value="seguranca" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Segurança
          </TabsTrigger>
          <TabsTrigger value="aparencia" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Aparência
          </TabsTrigger>
          <TabsTrigger value="dados" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Dados locais
          </TabsTrigger>
        </TabsList>

        <TabsContent value="perfil" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações do perfil</CardTitle>
              <CardDescription>
                Dados usados no cabeçalho, sidebar e telas demonstrativas. Perfil atual: {role === 'gestor' ? 'Gestor' : 'Profissional'}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20 border-4 border-primary/12">
                  <AvatarFallback className="bg-[#0D3B66] text-white text-xl">{profile.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <Button variant="outline" size="sm">Foto simulada</Button>
                  <p className="mt-1 text-xs text-muted-foreground">As alterações ficam salvas localmente neste navegador.</p>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome completo</Label>
                  <Input
                    id="nome"
                    value={localProfile.nome}
                    onChange={(event) => setLocalProfile((prev) => ({ ...prev, nome: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={localProfile.email}
                    onChange={(event) => setLocalProfile((prev) => ({ ...prev, email: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cargo">Cargo / especialidade</Label>
                  <Input
                    id="cargo"
                    value={localProfile.cargo}
                    onChange={(event) => setLocalProfile((prev) => ({ ...prev, cargo: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registro">Registro profissional</Label>
                  <Input
                    id="registro"
                    value={localProfile.registro}
                    onChange={(event) => setLocalProfile((prev) => ({ ...prev, registro: event.target.value }))}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveProfile} disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Salvando...
                    </span>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Salvar alterações
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notificacoes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Preferências de notificação</CardTitle>
              <CardDescription>Controle os alertas demonstrativos mostrados ao longo da navegação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                {
                  key: 'novaAvaliacao',
                  title: 'Nova avaliação',
                  description: 'Exibir aviso quando um novo registro clínico for salvo.',
                },
                {
                  key: 'lembreteAcompanhamento',
                  title: 'Lembrete de acompanhamento',
                  description: 'Mostrar lembretes de agenda no cabeçalho e dashboard.',
                },
                {
                  key: 'peiAtualizado',
                  title: 'PEI atualizado',
                  description: 'Avisar quando uma nova versão do plano for criada ou aprovada.',
                },
                {
                  key: 'emailResume',
                  title: 'Resumo por e-mail',
                  description: 'Simular resumo semanal por e-mail na experiência de demonstração.',
                },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <Switch
                    checked={notifications[item.key as keyof typeof notifications]}
                    onCheckedChange={(checked) => updateNotifications({ [item.key]: checked })}
                  />
                </div>
              ))}

              <div className="flex justify-end">
                <Button onClick={handleSaveNotifications}>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar preferências
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seguranca" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Segurança simulada</CardTitle>
              <CardDescription>Esta área representa a experiência de produto, sem autenticação real.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl border bg-muted/30 p-4">
                <p className="font-medium">Sessão ativa neste navegador</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  O MVP não possui backend real; os dados são armazenados localmente para manter a continuidade da demonstração.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input type="password" value="••••••••" readOnly />
                <Button variant="outline">Alterar senha (simulado)</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="aparencia" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Aparência da experiência</CardTitle>
              <CardDescription>Escolha o modo preferido para a demonstração.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              {[
                { key: 'claro', title: 'Claro' },
                { key: 'escuro', title: 'Escuro' },
                { key: 'sistema', title: 'Sistema' },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setAppearance(option.key as typeof appearance)}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    appearance === option.key ? 'border-primary bg-primary/5' : 'hover:bg-muted/35'
                  }`}
                >
                  <div className="mb-3 h-20 rounded-xl border bg-background" />
                  <p className="font-medium">{option.title}</p>
                  <p className="text-sm text-muted-foreground">Preferência salva localmente.</p>
                </button>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dados" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dados locais do MVP</CardTitle>
              <CardDescription>Reinicie a base demonstrativa e limpe as alterações salvas no navegador.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl border bg-muted/30 p-4">
                <p className="font-medium">Persistência local habilitada</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Cadastros, avaliações, PEIs e preferências desta demo ficam armazenados no navegador para manter a continuidade entre sessões.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button variant="destructive" onClick={handleResetDemo}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Restaurar dados originais
                </Button>
                <Button variant="outline" onClick={() => toast.success('Nenhum backend real está conectado a esta demonstração.')}>
                  Verificar integrações
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
