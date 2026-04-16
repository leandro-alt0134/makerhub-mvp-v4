'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useSession } from '@/lib/session-context'

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/alunos', label: 'Alunos', icon: Users },
  { href: '/avaliacoes', label: 'Avaliações', icon: ClipboardList },
  { href: '/evolucao', label: 'Evolução', icon: TrendingUp },
  { href: '/pei', label: 'PEI', icon: FileText },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { role, profile } = useSession()

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-5 py-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-[#FAF5E6] shadow-sm">
            <Image src="/images/icon.png" alt="Universo Maker" width={42} height={42} className="object-contain" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-sidebar-foreground">Universo Maker</p>
            <p className="truncate text-xs text-sidebar-foreground/60">SGN · MVP demonstrativo</p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3 py-4">
        <div className="rounded-2xl border border-sidebar-border/70 bg-sidebar-accent/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-sidebar-foreground">Modo de navegação</p>
              <p className="mt-1 text-xs text-sidebar-foreground/65">
                {role === 'gestor'
                  ? 'Indicadores executivos e visão ampla da operação.'
                  : 'Registros clínicos, evolução e construção de PEI.'}
              </p>
            </div>
            <Badge className="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary">
              {role === 'gestor' ? <Building2 className="mr-1 h-3.5 w-3.5" /> : <Stethoscope className="mr-1 h-3.5 w-3.5" />}
              {role === 'gestor' ? 'Gestor' : 'Profissional'}
            </Badge>
          </div>
        </div>

        <SidebarGroup className="mt-5">
          <SidebarGroupLabel className="px-3 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/50">
            Menu Principal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={cn(
                        'h-10 rounded-xl px-3 transition-colors',
                        isActive
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground/76 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                      )}
                    >
                      <Link href={item.href} className="flex items-center gap-3">
                        <item.icon className="h-5 w-5" />
                        <span className="font-medium">{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="px-3 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/50">
            Sistema
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === '/configuracoes'}
                  className={cn(
                    'h-10 rounded-xl px-3 transition-colors',
                    pathname === '/configuracoes'
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                      : 'text-sidebar-foreground/76 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <Link href="/configuracoes" className="flex items-center gap-3">
                    <Settings className="h-5 w-5" />
                    <span className="font-medium">Configurações</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-sidebar-accent/50 p-3">
          <Avatar className="h-10 w-10 border-2 border-sidebar-primary/30">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-sm font-medium">
              {profile.initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-sidebar-foreground">{profile.nome}</p>
            <p className="truncate text-xs text-sidebar-foreground/60">{profile.cargo}</p>
          </div>
          <Link
            href="/"
            className="rounded-md p-2 text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
