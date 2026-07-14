import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Alerta } from '../types/Alerta'

interface AlertasState {
  alertas: Alerta[]
  executado: boolean   // guard para não rodar detecções duas vezes

  setAlertas(alertas: Alerta[]): void
  marcarExeutado(): void
  marcarEmAnalise(id: string, responsavelId: string): void
  descartar(id: string, observacao: string): void
  confirmar(id: string, observacoes: string, responsavelId: string): void
  getAtivos(): Alerta[]
  getCriticos(): Alerta[]
}

export const useAlertasStore = create<AlertasState>()(
  persist(
    (set, get) => ({
      alertas: [],
      executado: false,

      setAlertas(alertas) {
        // Merge: mantém status de alertas já existentes, adiciona novos
        const atuais = get().alertas
        const idsAtuais = new Map(atuais.map(a => [a.id, a]))
        const merged = alertas.map(a => idsAtuais.has(a.id) ? idsAtuais.get(a.id)! : a)
        set({ alertas: merged })
      },

      marcarExeutado() {
        set({ executado: true })
      },

      marcarEmAnalise(id, responsavelId) {
        set(s => ({
          alertas: s.alertas.map(a =>
            a.id === id ? { ...a, status: 'em_analise', responsavelId } : a,
          ),
        }))
      },

      descartar(id, observacoes) {
        set(s => ({
          alertas: s.alertas.map(a =>
            a.id === id ? { ...a, status: 'descartado', observacoes } : a,
          ),
        }))
      },

      confirmar(id, observacoes, responsavelId) {
        set(s => ({
          alertas: s.alertas.map(a =>
            a.id === id ? { ...a, status: 'confirmado', observacoes, responsavelId } : a,
          ),
        }))
      },

      getAtivos() {
        return get().alertas.filter(a => a.status === 'ativo' || a.status === 'em_analise')
      },

      getCriticos() {
        return get().alertas.filter(a => a.severidade === 'critica' && a.status === 'ativo')
      },
    }),
    { name: 'stg-alertas', version: 1 },
  ),
)
