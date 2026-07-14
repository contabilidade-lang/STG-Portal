import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface OutboxEmail {
  id: string
  para: string                 // e-mail do destinatário
  paraNome: string             // nome do destinatário
  cc?: string[]
  assunto: string
  templateNome: string
  htmlRenderizado: string      // HTML completo do e-mail
  eventId: string              // rastreabilidade
  eventTipo: string            // tipo do evento que gerou
  enviadoEm: string            // ISO timestamp
  status: 'enviado' | 'falha_simulada'
}

// ─── Estado ───────────────────────────────────────────────────────────────────

interface OutboxState {
  emails: OutboxEmail[]
  addEmail: (email: Omit<OutboxEmail, 'id' | 'enviadoEm'>) => void
  getAll: () => OutboxEmail[]
  getByEvent: (eventId: string) => OutboxEmail[]
  clear: () => void
  totalEnviados: number
}

export const useOutboxStore = create<OutboxState>()(
  persist(
    (set, get) => ({
      emails: [],
      totalEnviados: 0,

      addEmail(emailData) {
        const email: OutboxEmail = {
          ...emailData,
          id: `outbox-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          enviadoEm: new Date().toISOString(),
        }
        set(state => ({
          emails: [email, ...state.emails].slice(0, 500), // max 500 e-mails
          totalEnviados: state.totalEnviados + 1,
        }))
      },

      getAll() {
        return get().emails
      },

      getByEvent(eventId) {
        return get().emails.filter(e => e.eventId === eventId)
      },

      clear() {
        set({ emails: [], totalEnviados: 0 })
      },
    }),
    {
      name: 'stg-outbox',
      partialize: state => ({ emails: state.emails, totalEnviados: state.totalEnviados }),
    }
  )
)
