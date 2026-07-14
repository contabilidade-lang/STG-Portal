// ─── Parcela ─────────────────────────────────────────────────────────────────

export type StatusParcela = 'paga' | 'aberta' | 'vencida' | 'cancelada'

export interface Parcela {
  readonly id: string
  readonly apoliceId: string
  readonly numero: number
  readonly totalParcelas: number
  readonly vencimento: string     // ISO date
  readonly valor: number
  readonly valorPago?: number
  readonly dataPagamento?: string // ISO date
  readonly status: StatusParcela
  readonly linhaDigitavel?: string
  readonly nossoNumero?: string
}
