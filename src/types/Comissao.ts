// ─── Comissão ────────────────────────────────────────────────────────────────

export type StatusComissao = 'a_pagar' | 'paga' | 'estornada' | 'bloqueada'

export interface Comissao {
  readonly id: string
  readonly apoliceId: string
  readonly apoliceNumero: string
  readonly corretorId: string
  readonly corretoraId: string
  readonly parcelaId: string
  readonly numeroParcela: number
  readonly valorBase: number      // prêmio da parcela
  readonly percentual: number     // ex: 25 (%)
  readonly valorComissao: number  // valorBase * percentual / 100
  readonly status: StatusComissao
  readonly competencia: string    // 'YYYY-MM'
  readonly dataPagamento?: string // ISO date
  readonly criadoEm: string
}
