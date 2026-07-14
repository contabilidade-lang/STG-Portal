// ─── Corretora ───────────────────────────────────────────────────────────────

export interface Corretora {
  readonly id: string
  readonly razaoSocial: string
  readonly cnpj: string
  readonly susep: string
  readonly comissaoPct: number   // ex: 25 (%)
  readonly ativa: boolean
  readonly email?: string
  readonly telefone?: string
  readonly logo?: string
}
