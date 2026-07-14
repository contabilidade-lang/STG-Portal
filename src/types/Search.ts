// ─── Tipos de Busca Global ───────────────────────────────────────────────────

export type SearchResultType = 'apolice' | 'segurado' | 'sinistro' | 'cotacao'

export interface SearchResult {
  tipo: SearchResultType
  id: string
  titulo: string
  subtitulo: string
  rotaDestino: string
  icone: string
  meta?: string
}

export interface SearchResultsGrouped {
  apolice: SearchResult[]
  segurado: SearchResult[]
  sinistro: SearchResult[]
  cotacao: SearchResult[]
}
