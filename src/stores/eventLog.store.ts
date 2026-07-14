import { create } from 'zustand'
import type { AppEvent, EventType } from '../types/Event'

// ─── Entrada de log de evento ─────────────────────────────────────────────────

export interface EventLogEntry {
  event: AppEvent
  handlersExecutados: number
  registradoEm: string
}

// ─── Estado ───────────────────────────────────────────────────────────────────

interface EventLogState {
  entries: EventLogEntry[]
  totalDisparados: number
  addEntry: (event: AppEvent, handlers: number) => void
  clearLog: () => void
  getByTipo: (tipo: EventType) => EventLogEntry[]
}

export const useEventLogStore = create<EventLogState>((set, get) => ({
  entries: [],
  totalDisparados: 0,

  addEntry(event, handlersExecutados) {
    const entry: EventLogEntry = {
      event,
      handlersExecutados,
      registradoEm: new Date().toISOString(),
    }
    set(state => ({
      entries: [entry, ...state.entries].slice(0, 200), // max 200 entradas
      totalDisparados: state.totalDisparados + 1,
    }))
  },

  clearLog() {
    set({ entries: [], totalDisparados: 0 })
  },

  getByTipo(tipo) {
    return get().entries.filter(e => e.event.tipo === tipo)
  },
}))
