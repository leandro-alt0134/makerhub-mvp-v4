'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type DemoRole = 'gestor' | 'profissional'
export type AppearanceMode = 'claro' | 'escuro' | 'sistema'

export interface DemoProfile {
  nome: string
  email: string
  cargo: string
  registro?: string
  initials: string
}

interface NotificationPrefs {
  novaAvaliacao: boolean
  lembreteAcompanhamento: boolean
  peiAtualizado: boolean
  emailResume: boolean
}

interface SessionState {
  role: DemoRole
  profile: DemoProfile
  notifications: NotificationPrefs
  appearance: AppearanceMode
}

interface SessionContextType extends SessionState {
  applyRolePreset: (role: DemoRole) => void
  updateProfile: (data: Partial<DemoProfile>) => void
  updateNotifications: (data: Partial<NotificationPrefs>) => void
  setAppearance: (appearance: AppearanceMode) => void
  resetSession: () => void
}

const STORAGE_KEY = 'makerhub.demo.session.v1'

const ROLE_PRESETS: Record<DemoRole, DemoProfile> = {
  gestor: {
    nome: 'Mariana Costa',
    email: 'mariana.costa@universomaker.demo',
    cargo: 'Gestora Pedagógica',
    registro: 'Coord. 2048',
    initials: 'MC',
  },
  profissional: {
    nome: 'Dra. Ana Beatriz',
    email: 'ana.beatriz@universomaker.demo',
    cargo: 'Psicóloga',
    registro: 'CRP 06/123456',
    initials: 'AB',
  },
}

const DEFAULT_STATE: SessionState = {
  role: 'profissional',
  profile: ROLE_PRESETS.profissional,
  notifications: {
    novaAvaliacao: true,
    lembreteAcompanhamento: true,
    peiAtualizado: true,
    emailResume: false,
  },
  appearance: 'claro',
}

const SessionContext = createContext<SessionContextType | undefined>(undefined)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(DEFAULT_STATE)

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return
    try {
      const parsed = JSON.parse(saved) as SessionState
      setState({
        ...DEFAULT_STATE,
        ...parsed,
      })
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo<SessionContextType>(() => ({
    ...state,
    applyRolePreset: (role: DemoRole) => {
      setState((prev: SessionState) => ({
        ...prev,
        role,
        profile: ROLE_PRESETS[role],
      }))
    },
    updateProfile: (data: Partial<DemoProfile>) => {
      setState((prev: SessionState) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...data,
          initials:
            data.initials ??
            (data.nome ?? prev.profile.nome)
              .split(' ')
              .map((part: string) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase(),
        },
      }))
    },
    updateNotifications: (data: Partial<NotificationPrefs>) => {
      setState((prev: SessionState) => ({
        ...prev,
        notifications: { ...prev.notifications, ...data },
      }))
    },
    setAppearance: (appearance: AppearanceMode) => {
      setState((prev: SessionState) => ({ ...prev, appearance }))
    },
    resetSession: () => setState(DEFAULT_STATE),
  }), [state])

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const context = useContext(SessionContext)
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider')
  }
  return context
}
