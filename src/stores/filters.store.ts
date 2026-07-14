import { create } from 'zustand'

// ─── Tipos de filtro por entidade ─────────────────────────────────────────────

interface ApolicesFilters {
  status?: string
  search?: string
  corretorId?: string
}

interface SinistrosFilters {
  status?: string
  search?: string
}

interface CotacoesFilters {
  status?: string
  search?: string
}

interface SeguradosFilters {
  search?: string
  tipo?: 'PF' | 'PJ'
  corretorId?: string
}

// ─── Estado e ações ──────────────────────────────────────────────────────────

interface FiltersState {
  apolices:  ApolicesFilters
  sinistros: SinistrosFilters
  cotacoes:  CotacoesFilters
  segurados: SeguradosFilters

  setApolicesFiltros:  (f: Partial<ApolicesFilters>) => void
  setSinistrosFiltros: (f: Partial<SinistrosFilters>) => void
  setCotacoesFiltros:  (f: Partial<CotacoesFilters>) => void
  setSeguradosFiltros: (f: Partial<SeguradosFilters>) => void

  /** Reseta os filtros de uma entidade específica */
  resetFilters: (slice: 'apolices' | 'sinistros' | 'cotacoes' | 'segurados') => void
  /** Reseta todos os filtros de todas as entidades */
  resetAll: () => void
}

const INITIAL: Pick<FiltersState, 'apolices' | 'sinistros' | 'cotacoes' | 'segurados'> = {
  apolices:  {},
  sinistros: {},
  cotacoes:  {},
  segurados: {},
}

export const useFiltersStore = create<FiltersState>(set => ({
  ...INITIAL,

  setApolicesFiltros:  f => set(s => ({ apolices:  { ...s.apolices,  ...f } })),
  setSinistrosFiltros: f => set(s => ({ sinistros: { ...s.sinistros, ...f } })),
  setCotacoesFiltros:  f => set(s => ({ cotacoes:  { ...s.cotacoes,  ...f } })),
  setSeguradosFiltros: f => set(s => ({ segurados: { ...s.segurados, ...f } })),

  resetFilters: slice => set({ [slice]: {} }),
  resetAll:     () => set({ ...INITIAL }),
}))
