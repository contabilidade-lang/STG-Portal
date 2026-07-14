// ─── Apólice & Cobertura ─────────────────────────────────────────────────────
import type { CoberturaTipo } from './Produto'

export type StatusApolice = 'ativa' | 'cancelada' | 'vencida' | 'renovada' | 'suspensa'

export interface Cobertura {
  readonly id: string
  readonly apoliceId: string
  readonly tipo: CoberturaTipo
  /** Limite Máximo de Indenização */
  readonly lmi: number
  /** Limite Máximo de Garantia */
  readonly lmg: number
  /** Franquia em R$ */
  readonly franquia: number
  readonly clausulas: readonly string[]
  readonly ativa: boolean
}

export interface EventoTimeline {
  readonly id: string
  readonly apoliceId: string
  readonly data: string         // ISO date
  readonly tipo: 'emissao' | 'endosso' | 'sinistro' | 'renovacao' | 'cancelamento' | 'pagamento' | 'vencimento'
  readonly titulo: string
  readonly descricao: string
  readonly usuarioNome?: string
}

export interface Apolice {
  readonly id: string
  readonly numero: string
  readonly produtoId: string
  readonly produtoNome: string
  readonly seguradoId: string
  readonly seguradoNome: string
  readonly corretorId: string
  readonly corretorNome: string
  readonly corretoraId: string
  readonly vigenciaInicio: string   // ISO date
  readonly vigenciaFim: string      // ISO date
  readonly premioTotal: number
  readonly premioLiquido: number
  readonly lmi: number
  readonly lmg: number
  readonly status: StatusApolice
  readonly numeroParcelas: number
  readonly criadoEm: string
  readonly renovacaoDeId?: string   // id da apólice anterior
}
