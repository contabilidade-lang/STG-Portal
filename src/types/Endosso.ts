// ─── Endosso ─────────────────────────────────────────────────────────────────

export type TipoEndosso =
  | 'Alteração de LMI'
  | 'Inclusão de cobertura'
  | 'Exclusão de cobertura'
  | 'Alteração de segurado'
  | 'Alteração de endereço'
  | 'Alteração de prazo'
  | 'Cancelamento'
  | 'Correção'

export type StatusEndosso = 'solicitado' | 'em_analise' | 'aprovado' | 'recusado' | 'emitido'

export interface Endosso {
  readonly id: string
  readonly numero: string
  readonly apoliceId: string
  readonly apoliceNumero: string
  readonly tipo: TipoEndosso
  readonly descricao: string
  readonly valorAlteracao: number   // pode ser negativo (redução de prêmio)
  readonly dataEmissao: string      // ISO date
  readonly dataSolicitacao: string  // ISO date
  readonly responsavelId: string
  readonly responsavelNome: string
  readonly status: StatusEndosso
  readonly justificativa?: string   // obrigatório se recusado
}
