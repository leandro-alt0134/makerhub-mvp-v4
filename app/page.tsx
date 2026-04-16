'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowRight, Building2, Eye, EyeOff, ShieldCheck, Stethoscope } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSession, type DemoRole } from '@/lib/session-context'
import { cn } from '@/lib/utils'

const roleOptions: Array<{
  role: DemoRole
  label: string
  description: string
  icon: typeof Building2
}> = [
  {
    role: 'gestor',
    label: 'Gestor',
    description: 'Visão executiva, indicadores e acompanhamento global.',
    icon: Building2,
  },
  {
    role: 'profissional',
    label: 'Terapeuta / Profissional',
    description: 'Foco em avaliações, evolução clínica e PEI.',
    icon: Stethoscope,
  },
]

export default function LoginPage() {
  const router = useRouter()
  const { applyRolePreset, role } = useSession()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [selectedRole, setSelectedRole] = useState<DemoRole>(role)
  const [isLoading, setIsLoading] = useState(false)

  const handleAccess = async (targetRole: DemoRole) => {
    setIsLoading(true)
    applyRolePreset(targetRole)
    await new Promise((resolve) => setTimeout(resolve, 900))
    router.push('/dashboard')
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    await handleAccess(selectedRole)
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative hidden overflow-hidden bg-[#0D3B66] lg:flex">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(247,183,49,0.18),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(31,122,140,0.3),transparent_35%)]" />
          <div className="relative z-10 flex h-full flex-col justify-between px-14 py-16 text-white">
            <div className="max-w-xl space-y-8">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 p-2 backdrop-blur">
                  <Image src="/images/icon.png" alt="Universo Maker" width={68} height={68} className="object-contain" />
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-white/60">Universo Maker</p>
                  <h1 className="text-3xl font-semibold text-[#F7B731]">Acompanhamento SGN - Sistema de Gestão de Neurodivergências</h1>
                </div>
              </div>

              <div className="space-y-5">
                <Badge className="bg-white/10 text-white hover:bg-white/10">
                  MVP navegável para demonstração e validação
                </Badge>
                <h2 className="text-5xl font-semibold leading-tight text-balance">
                  Um ambiente institucional para acompanhamento multidisciplinar, evolução e PEI.
                </h2>
                <p className="max-w-lg text-lg leading-relaxed text-white/78">
                  Navegação fluida, registros simulados, dashboards de acompanhamento e geração de PEI
                  com aparência profissional para apresentação de produto.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur">
                  <p className="text-3xl font-semibold text-[#F7B731]">360°</p>
                  <p className="mt-2 text-sm text-white/72">Visão integrada do aluno, avaliações e plano individual.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur">
                  <p className="text-3xl font-semibold text-[#F7B731]">7</p>
                  <p className="mt-2 text-sm text-white/72">Domínios avaliativos para leitura clínica e pedagógica.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur">
                  <p className="text-3xl font-semibold text-[#F7B731]">PEI</p>
                  <p className="mt-2 text-sm text-white/72">Fluxo com sugestão, revisão manual, histórico e PDF local.</p>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between gap-8">
              <div className="max-w-md rounded-3xl border border-white/10 bg-white/8 p-5 backdrop-blur">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-[#F7B731]" />
                  <p className="font-medium">Pronto para demonstração</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-white/72">
                  Dados mockados persistem localmente no navegador para que você possa cadastrar, avaliar,
                  editar PEI e continuar de onde parou.
                </p>
              </div>

              <div className="relative h-60 w-60 shrink-0">
                <Image
                  src="/images/mascote.png"
                  alt="Ilustração Universo Maker"
                  fill
                  className="object-contain opacity-90 drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 lg:px-12">
          <div className="w-full max-w-lg space-y-8">
            <div className="flex flex-col items-center gap-3 text-center lg:hidden">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg">
                <Image src="/images/icon.png" alt="Universo Maker" width={70} height={70} className="object-contain" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Universo Maker</p>
                <h1 className="text-2xl font-semibold text-[#0D3B66]">Sistema de Gestão de Neurodivergências</h1>
              </div>
            </div>

            <Card className="border-[#E8E4D8] bg-white shadow-[0_24px_60px_-24px_rgba(13,59,102,0.22)]">
              <CardHeader className="space-y-2">
                <CardTitle className="text-2xl font-semibold text-[#0D3B66]">Entrar no ambiente demonstrativo</CardTitle>
                <CardDescription>
                  Escolha um perfil de navegação e acesse o MVP com operações simuladas.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="grid gap-3 md:grid-cols-2">
                  {roleOptions.map((option) => {
                    const Icon = option.icon
                    const active = option.role == selectedRole
                    return (
                      <button
                        key={option.role}
                        type="button"
                        onClick={() => setSelectedRole(option.role)}
                        className={cn(
                          'rounded-2xl border p-4 text-left transition-all',
                          active
                            ? 'border-[#0D3B66] bg-[#0D3B66]/4 shadow-sm'
                            : 'border-border hover:border-[#1F7A8C]/40 hover:bg-muted/40'
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="rounded-xl bg-[#0D3B66]/8 p-2 text-[#0D3B66]">
                            <Icon className="h-5 w-5" />
                          </div>
                          {active && <Badge className="bg-[#0D3B66] hover:bg-[#0D3B66]">Selecionado</Badge>}
                        </div>
                        <p className="mt-4 font-medium">{option.label}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{option.description}</p>
                      </button>
                    )
                  })}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={selectedRole === 'gestor' ? 'gestor@instituicao.com' : 'profissional@clinica.com'}
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="h-11 border-[#E8E4D8] focus-visible:ring-[#1F7A8C]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="h-11 border-[#E8E4D8] pr-11 focus-visible:ring-[#1F7A8C]"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-11 w-11 text-muted-foreground"
                        onClick={() => setShowPassword((current) => !current)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="remember"
                        checked={rememberMe}
                        onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
                      />
                      <Label htmlFor="remember" className="text-sm font-normal text-muted-foreground">
                        Manter preferências neste navegador
                      </Label>
                    </div>
                    <Button variant="link" className="h-auto p-0 text-[#1F7A8C]">
                      Esqueceu a senha?
                    </Button>
                  </div>

                  <Button type="submit" className="h-11 w-full bg-[#0D3B66] hover:bg-[#0B3156]" disabled={isLoading}>
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Entrando...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Entrar como {selectedRole === 'gestor' ? 'Gestor' : 'Profissional'}
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    )}
                  </Button>
                </form>
              </CardContent>

              <CardFooter className="flex flex-col gap-4">
                <div className="flex w-full items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">acesso rápido</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <div className="grid w-full gap-3 md:grid-cols-2">
                  <Button
                    variant="outline"
                    className="h-11 border-[#1F7A8C]/30 text-[#0D3B66] hover:bg-[#1F7A8C]/6"
                    onClick={() => handleAccess('gestor')}
                    disabled={isLoading}
                  >
                    <Building2 className="mr-2 h-4 w-4" />
                    Acesso gestor
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 border-[#1F7A8C]/30 text-[#0D3B66] hover:bg-[#1F7A8C]/6"
                    onClick={() => handleAccess('profissional')}
                    disabled={isLoading}
                  >
                    <Stethoscope className="mr-2 h-4 w-4" />
                    Acesso profissional
                  </Button>
                </div>
              </CardFooter>
            </Card>

            <p className="text-center text-sm text-muted-foreground">
              MVP com navegação demonstrativa, persistência local e exportação de PEI em PDF.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
