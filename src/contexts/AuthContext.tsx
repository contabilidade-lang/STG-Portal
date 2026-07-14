import React, { createContext, useContext, useState, useCallback } from 'react'
import type { User, Role, Permission } from '../types/User'
import { getMockUserByRole } from '../mocks/users.mock'
import { useNotificationsStore } from '../stores/notifications.store'
import { getSeedNotifications } from '../mocks/notifications.mock'

// ─── Chave de persistência ────────────────────────────────────────────────────

/** Chave canônica do localStorage para o usuário autenticado (Fase 1+) */
export const AUTH_STORAGE_KEY = 'stg.user'

// ─── Tipos do contexto ────────────────────────────────────────────────────────

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  /** Verifica se o usuário possui uma permissão específica */
  can: (perm: Permission) => boolean
  /** Alias semântico de `can` — idêntico em comportamento */
  hasPermission: (perm: Permission) => boolean
  /** Verifica se o usuário possui pelo menos um dos roles informados */
  hasRole: (...roles: Role[]) => boolean
  login: (email: string, password: string, role: Role) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

// ─── Helper de validação ──────────────────────────────────────────────────────

function isValidUser(parsed: unknown): parsed is User {
  if (!parsed || typeof parsed !== 'object') return false
  const u = parsed as Record<string, unknown>
  return (
    typeof u.id === 'string' &&
    typeof u.role === 'string' &&
    Array.isArray(u.permissions)
  )
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    for (const key of [AUTH_STORAGE_KEY, 'stg_user']) {
      try {
        const raw = localStorage.getItem(key)
        if (!raw) continue
        const parsed = JSON.parse(raw)
        if (isValidUser(parsed)) {
          if (key !== AUTH_STORAGE_KEY) {
            localStorage.setItem(AUTH_STORAGE_KEY, raw)
            localStorage.removeItem(key)
          }
          return parsed
        }
        localStorage.removeItem(key)
      } catch {
        localStorage.removeItem(key)
      }
    }
    return null
  })

  const can = useCallback(
    (perm: Permission): boolean => {
      if (!user || !Array.isArray(user.permissions)) return false
      return (user.permissions as readonly string[]).includes(perm)
    },
    [user],
  )

  const hasPermission = can

  const hasRole = useCallback(
    (...roles: Role[]): boolean => {
      if (!user) return false
      return roles.includes(user.role)
    },
    [user],
  )

  const login = useCallback(
    async (_email: string, _password: string, role: Role): Promise<boolean> => {
      await new Promise(r => setTimeout(r, 800))
      const mockUser = getMockUserByRole(role)
      setUser(mockUser)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser))

      // Seed de notificações ao logar (evita re-seed via store.seededUsers)
      const { seedNotifications } = useNotificationsStore.getState()
      const seeds = getSeedNotifications(mockUser.id)
      if (seeds.length > 0) {
        seedNotifications(mockUser.id, seeds)
      }

      console.info('[Auth] login:', {
        id: mockUser.id,
        name: mockUser.name,
        role: mockUser.role,
        permissions: mockUser.permissions.length,
      })
      return true
    },
    [],
  )

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    localStorage.removeItem('stg_user')
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, can, hasPermission, hasRole, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook base ───────────────────────────────────────────────────────────────

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
