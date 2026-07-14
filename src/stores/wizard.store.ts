import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DadosWizardCotacao } from '../types/Cotacao'

// ─── Estado ───────────────────────────────────────────────────────────────────

interface WizardState {
  step: number
  dados: Partial<DadosWizardCotacao>
  /** Timestamp ISO 8601 da última atualização do draft */
  savedAt?: string

  setStep: (step: number) => void
  updateDados: (partial: Partial<DadosWizardCotacao>) => void
  reset: () => void

  /**
   * Verifica se existe um draft com dados preenchidos.
   * Considera draft válido quando pelo menos um campo foi preenchido.
   */
  hasDraft: () => boolean

  /**
   * Retorna a idade do draft em dias (inteiro).
   * Retorna 0 se não há savedAt ou se o draft é de hoje.
   */
  getDraftAge: () => number
}

// ─── Store com persist ────────────────────────────────────────────────────────

export const useWizardStore = create<WizardState>()(
  persist(
    (set, get) => ({
      step: 1,
      dados: {},
      savedAt: undefined,

      setStep: (step) =>
        set({ step, savedAt: new Date().toISOString() }),

      updateDados: (partial) =>
        set(s => ({
          dados: { ...s.dados, ...partial },
          savedAt: new Date().toISOString(),
        })),

      reset: () =>
        set({ step: 1, dados: {}, savedAt: undefined }),

      hasDraft: () => {
        const { dados } = get()
        return Object.keys(dados).length > 0
      },

      getDraftAge: () => {
        const { savedAt } = get()
        if (!savedAt) return 0
        const diffMs = Date.now() - new Date(savedAt).getTime()
        return Math.floor(diffMs / (1000 * 60 * 60 * 24))
      },
    }),
    {
      // Chave canônica da Fase 1 (era 'wizard.cotacao.draft')
      name: 'stg.wizard.draft',
    },
  ),
)
