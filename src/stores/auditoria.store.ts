import { create } from 'zustand'
import type { AuditoriaEntry, AuditoriaAcao, AuditoriaEntidade } from '../mocks/auditoria.mock.ts'

// ─── Estado ───────────────────────────────────────────────────────────────────

interface AuditoriaState {
  sessionLog: AuditoriaEntry[]
  addEntry: (entry: Omit<AuditoriaEntry, 'id' | 'ts' | 'ip'>) => void
}

// Gera IDs únicos para session log
let _seq = 1000

export const useAuditoriaStore = create<AuditoriaState>((set) => ({
  sessionLog: [],

  addEntry(data) {
    const entry: AuditoriaEntry = {
      ...data,
      id: `aud-sess-${++_seq}`,
      ts: new Date().toISOString(),
      ip: '127.0.0.1', // sessão local de demo
    }
    set(state => ({ sessionLog: [entry, ...state.sessionLog] }))
  },
}))

// ─── Hook conveniente para usar em mutations ──────────────────────────────────

export function useAuditLog() {
  const addEntry = useAuditoriaStore(s => s.addEntry)

  return {
    log(
      usuarioId: string,
      usuarioNome: string,
      usuarioRole: string,
      acao: AuditoriaAcao,
      entidade: AuditoriaEntidade,
      entidadeDesc: string,
      detalhes?: string,
      entidadeId?: string,
    ) {
      addEntry({ usuarioId, usuarioNome, usuarioRole, acao, entidade, entidadeId, entidadeDesc, detalhes })
    },
  }
}

export type { AuditoriaEntry, AuditoriaAcao, AuditoriaEntidade }
