import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { EventType } from '../types/Event'
import { EVENT_CATALOG } from '../services/events/eventCatalog'

// ─── Tipos ────────────────────────────────────────────────────────────────────

export type FrequenciaDigest = 'imediato' | 'diario' | 'semanal'

export interface UserPreferences {
  userId: string
  inApp: Partial<Record<EventType, boolean>>
  email: Partial<Record<EventType, boolean>>
  digest: FrequenciaDigest
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

/** In-app: todos ligados por padrão */
function defaultInApp(): Partial<Record<EventType, boolean>> {
  return Object.fromEntries(
    EVENT_CATALOG.map(def => [def.tipo, true])
  ) as Partial<Record<EventType, boolean>>
}

/**
 * E-mail: ligado por padrão para eventos de maior relevância.
 * Eventos de baixo ruído (ex: parcela.gerada, sinistro.documento_anexado) desligados por padrão.
 */
function defaultEmail(): Partial<Record<EventType, boolean>> {
  const OFF_BY_DEFAULT: EventType[] = [
    'cotacao.criada',
    'sinistro.documento_anexado',
    'endosso.solicitado',
    'parcela.gerada',
    'parcela.paga',
    'sinistro.movimentacao',
    'usuario.criado',
    'usuario.desativado',
    'permissao.alterada',
  ]
  return Object.fromEntries(
    EVENT_CATALOG.map(def => [def.tipo, !OFF_BY_DEFAULT.includes(def.tipo)])
  ) as Partial<Record<EventType, boolean>>
}

// ─── Estado ───────────────────────────────────────────────────────────────────

interface PreferencesState {
  prefs: Record<string, UserPreferences>   // keyed by userId

  /** Retorna preferências do usuário (cria com defaults se não existir) */
  getPrefs: (userId: string) => UserPreferences

  /** Altera preferência de canal para um tipo de evento */
  setPref: (userId: string, eventType: EventType, canal: 'in_app' | 'email', value: boolean) => void

  /** Altera frequência do digest */
  setDigest: (userId: string, digest: FrequenciaDigest) => void

  /** Restaura preferências padrão */
  resetToDefaults: (userId: string) => void

  /** Verifica se um canal está habilitado para um tipo de evento */
  isEnabled: (userId: string, eventType: EventType, canal: 'in_app' | 'email') => boolean
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      prefs: {},

      getPrefs(userId) {
        const existing = get().prefs[userId]
        if (existing) return existing
        const defaults: UserPreferences = {
          userId,
          inApp: defaultInApp(),
          email: defaultEmail(),
          digest: 'imediato',
        }
        set(state => ({
          prefs: { ...state.prefs, [userId]: defaults },
        }))
        return defaults
      },

      setPref(userId, eventType, canal, value) {
        const current = get().getPrefs(userId)
        set(state => ({
          prefs: {
            ...state.prefs,
            [userId]: {
              ...current,
              [canal === 'in_app' ? 'inApp' : 'email']: {
                ...current[canal === 'in_app' ? 'inApp' : 'email'],
                [eventType]: value,
              },
            },
          },
        }))
      },

      setDigest(userId, digest) {
        const current = get().getPrefs(userId)
        set(state => ({
          prefs: { ...state.prefs, [userId]: { ...current, digest } },
        }))
      },

      resetToDefaults(userId) {
        const defaults: UserPreferences = {
          userId,
          inApp: defaultInApp(),
          email: defaultEmail(),
          digest: 'imediato',
        }
        set(state => ({
          prefs: { ...state.prefs, [userId]: defaults },
        }))
      },

      isEnabled(userId, eventType, canal) {
        const prefs = get().getPrefs(userId)
        const map = canal === 'in_app' ? prefs.inApp : prefs.email
        return map[eventType] ?? true
      },
    }),
    {
      name: 'stg-preferences',
      partialize: state => ({ prefs: state.prefs }),
    }
  )
)
