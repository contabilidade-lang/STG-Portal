// ─── Cotação ─────────────────────────────────────────────────────────────────

export type StatusCotacao =
  | 'rascunho'
  | 'em_subscricao'
  | 'aprovada'
  | 'recusada'
  | 'emitida'

export interface DadosWizardCotacao {
  // Passo 1 — Dados básicos
  readonly seguradoId?: string
  readonly produtoId?: string
  readonly vigenciaInicio?: string
  readonly vigenciaFim?: string
  // Passo 2 — Dados do veículo / operação
  readonly tipoOperacao?: string
  readonly descricaoMercadoria?: string
  readonly rotas?: readonly string[]
  // Passo 3 — Dados do risco
  readonly frotaTotal?: number
  readonly sinistrosUltimos5Anos?: number
  // Passo 4 — Coberturas
  readonly lmiSolicitado?: number
  readonly coberturasSelecionadas?: readonly string[]
  // Passo 5 — Subscrição
  readonly aceiteTermos?: boolean
  readonly premioCalculado?: number
  // Passo 6 — Emissão
  readonly contatoFinanceiro?: string
  readonly formaPagamento?: string
  readonly numeroParcelas?: number
}

export interface Cotacao {
  readonly id: string
  readonly numero: string
  readonly seguradoId: string
  readonly seguradoNome: string
  readonly produtoId: string
  readonly produtoNome: string
  readonly corretorId: string
  readonly corretoraId: string
  readonly status: StatusCotacao
  readonly dadosWizard: DadosWizardCotacao
  readonly premioEstimado?: number
  readonly numeroProposta?: string
  readonly criadoEm: string
  readonly atualizadoEm: string
}
