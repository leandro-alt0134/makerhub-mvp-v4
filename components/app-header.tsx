'use client'

import { useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Bell, Search, Menu, Sparkles, Building2, Stethoscope } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useSession } from '@/lib/session-context'

export function AppHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const { profile, role } = useSession()
  const [searchQuery, setSearchQuery] = useState('')

  const notifications = useMemo(
    () => [
      {
        id: 1,
        title: role === 'gestor' ? 'Indicadores atualizados' : 'Nova avaliação disponível',
        desc:
          role === 'gestor'
            ? 'O dashboard consolidou os registros mais recentes da equipe.'
            : 'Lucas Mendes recebeu um novo registro multidisciplinar.',
        time: 'Há 10 minutos',
      },
      {
        id: 2,
        title: 'PEI pronto para revisão',
        desc:
          role === 'gestor'
            ? 'Dois planos aguardam validação institucional.'
            : 'Miguel Santos possui uma nova sugestão de PEI.',
        time: 'Há 1 hora',
      },
      {
        id: 3,
        title: 'Acompanhamentos próximos',
        desc: 'A agenda demonstrativa foi sincronizada com os dados locais.',
        time: 'Hoje',
      },
    ],
    [role]
  )

  const handleSearch = () => {
    const query = searchQuery.trim()
    if (!query) {
      router.push('/alunos')
      return
    }
    router.push(`/alunos?q=${encodeURIComponent(query)}`)
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden">
          <Menu className="h-5 w-5" />
        </SidebarTrigger>

        <div className="relative hidden md:flex md:items-center">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar alunos, PEI ou avaliações..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                handleSearch()
              }
            }}
            className="w-72 pl-9 lg:w-96"
          />
          <Button variant="ghost" size="sm" className="ml-2" onClick={handleSearch}>
            Buscar
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="outline" className="hidden gap-2 rounded-full px-3 py-1 sm:inline-flex">
          {role === 'gestor' ? <Building2 className="h-3.5 w-3.5" /> : <Stethoscope className="h-3.5 w-3.5" />}
          {role === 'gestor' ? 'Perfil gestor' : 'Perfil profissional'}
        </Badge>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <Badge
                variant="destructive"
                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-[10px]"
              >
                {notifications.length}
              </Badge>
              <span className="sr-only">Notificações</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[22rem]">
            <DropdownMenuLabel className="flex items-center gap-2 font-semibold">
              <Sparkles className="h-4 w-4 text-primary" />
              Atualizações do MVP
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.map((notification) => (
              <DropdownMenuItem key={notification.id} className="flex flex-col items-start gap-1 p-3">
                <span className="font-medium">{notification.title}</span>
                <span className="text-sm text-muted-foreground">{notification.desc}</span>
                <span className="text-xs text-muted-foreground/70">{notification.time}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-[#0D3B66] text-white">{profile.initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="font-semibold">{profile.nome}</span>
                <span className="text-sm font-normal text-muted-foreground">{profile.email}</span>
                <span className="mt-1 text-xs text-muted-foreground">{profile.cargo}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/configuracoes')}>Meu Perfil</DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/configuracoes')}>Configurações</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onClick={() => router.push('/')}>
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
