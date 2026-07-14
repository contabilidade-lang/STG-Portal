import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AgendamentoRelatorio, PeriodicidadeAgendamento } from '../types/Relatorio'

interface AgendamentosState {
  agendamentos: AgendamentoRelatorio[]
  addAgendamento: (a: Omit<AgendamentoRelatorio, 'id' | 'criadoEm'>) => AgendamentoRelatorio
  toggleAtivo: (id: string) => void
  removeAgendamento: (id: string) => void
  updateAgendamento: (id: string, updates: Partial<AgendamentoRelatorio>) => void
}

export const useAgendamentosStore = create<AgendamentosState>()(
  persist(
    (set, get) => ({
      agendamentos: [],

      addAgendamento: (a) => {
        const novo: AgendamentoRelatorio = {
          ...a,
          id: `agen-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          criadoEm: new Date().toISOString(),
          ativo: true,
        }
        set(s => ({ agendamentos: [novo, ...s.agendamentos] }))
        return novo
      },

      toggleAtivo: (id) => {
        set(s => ({
          agendamentos: s.agendamentos.map(a =>
            a.id === id ? { ...a, ativo: !a.ativo } : a
          ),
        }))
      },

      removeAgendamento: (id) => {
        set(s => ({ agendamentos: s.agendamentos.filter(a => a.id !== id) }))
      },

      updateAgendamento: (id, updates) => {
        set(s => ({
          agendamentos: s.agendamentos.map(a =>
            a.id === id ? { ...a, ...updates } : a
          ),
        }))
      },
    }),
    { name: 'stg-agendamentos' }
  )
)
