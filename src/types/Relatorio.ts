// ─── Tipos de Relatório ───────────────────────────────────────────────────────

export type PeriodoRelatorio = '7d' | '30d' | '90d' | '6m' | '12m' | 'ytd' | 'custom'

export interface PeriodoFiltro {
  tipo: PeriodoRelatorio
  inicio?: string   // ISO, quando custom
  fim?: string      // ISO, quando custom
}

export interface ExportRequest {
  relatorioId: string
  formato: 'xlsx' | 'pdf' | 'csv'
  filtros: Record<string, unknown>
}

// ─── Dados de saída dos métodos do service ────────────────────────────────────

export interface ProducaoMensal {
  mes: string            // 'Jan/25', 'Fev/25', etc.
  mesISO: string         // '2025-01'
  premioEmitido: number
  contagemApolices: number
}

export interface FunilConversao {
  cotacoes: number
  emSubscricao: number
  aprovadas: number
  emitidas: number
  taxaConversao: number  // 0-100
}

export interface SinistralidadeProduto {
  produto: string
  produtoId: string
  premioTotal: number
  indenizacoes: number
  reservas: number
  sinistralidade: number  // 0-100
}

export interface TopCorretor {
  corretorId: string
  nome: string
  corretoraId: string
  corretoraNome: string
  premio: number
  apolices: number
  sinistralidade: number
  comissaoPaga: number
  taxaConversao: number
}

export interface RankingProduto {
  produtoId: string
  nome: string
  apolices: number
  premioTotal: number
  share: number           // 0-100
  sinistralidade: number  // 0-100
}

export interface SlaMedio {
  medioHoras: number
  dentroSLA: number
  foraSLA: number
  distribuicao: Array<{ faixa: string; qtd: number }>
}

export interface ComissoesConsolidado {
  previsto: number
  liberado: number
  pago: number
  projecao90d: number
}

export interface AuditoriaResumo {
  totalEventos: number
  porTipo: Array<{ tipo: string; qtd: number }>
  porUsuario: Array<{ usuario: string; qtd: number }>
  porEntidade: Array<{ entidade: string; qtd: number }>
}

export interface KpiRelatorio {
  label: string
  valor: string | number
  hint?: string
  delta?: number      // positivo = crescimento, negativo = queda
  deltaLabel?: string // ex: "vs mês anterior"
  format?: 'brl' | 'pct' | 'number' | 'text'
}

// ─── Agendamento de relatório ─────────────────────────────────────────────────

export type PeriodicidadeAgendamento = 'diaria' | 'semanal' | 'mensal'

export interface AgendamentoRelatorio {
  id: string
  relatorioId: string
  relatorioNome: string
  destinatarios: string[]   // userId[]
  periodicidade: PeriodicidadeAgendamento
  horario: string           // 'HH:MM'
  formato: 'xlsx' | 'pdf' | 'csv'
  ativo: boolean
  criadoPor: string
  criadoEm: string
  ultimoEnvioEm?: string
}
