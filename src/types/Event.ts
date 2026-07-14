// ─── Tipos de Evento ──────────────────────────────────────────────────────────

export type EventType =
  // Cotações
  | 'cotacao.criada'
  | 'cotacao.aprovada'
  | 'cotacao.recusada'
  | 'cotacao.complemento_solicitado'
  // Apólices
  | 'apolice.emitida'
  | 'apolice.cancelada'
  | 'apolice.vence_em_60d'
  | 'apolice.vence_em_30d'
  | 'apolice.vence_em_15d'
  // Endossos
  | 'endosso.solicitado'
  | 'endosso.aprovado'
  | 'endosso.recusado'
  // Parcelas
  | 'parcela.gerada'
  | 'parcela.vence_em_5d'
  | 'parcela.vencida'
  | 'parcela.paga'
  // Sinistros
  | 'sinistro.aberto'
  | 'sinistro.documento_solicitado'
  | 'sinistro.documento_anexado'
  | 'sinistro.movimentacao'
  | 'sinistro.aprovado'
  | 'sinistro.pago'
  | 'sinistro.negado'
  // Sistema
  | 'usuario.criado'
  | 'usuario.desativado'
  | 'permissao.alterada'
  // Fase 7 — Subscrição / Regulação / SLA / Alertas
  | 'subscricao.decidida'
  | 'sinistro.perito_designado'
  | 'sinistro.vistoria_realizada'
  | 'sinistro.parecer_emitido'
  | 'sinistro.calculo_atualizado'
  | 'sla.estourado'
  | 'alerta.detectado'
  | 'alerta.confirmado'
  // Fase 8 — Renovação + Área do Cliente
  | 'renovacao.lembrete_enviado'
  | 'renovacao.pre_cotacao_gerada'
  | 'renovacao.perdida'
  | 'cliente.aceitou_proposta'
  | 'cliente.recusou_proposta'
  | 'cliente.anexou_documento_via_link'
  // Fase 9 — Relatórios
  | 'relatorio.exportado'
  | 'relatorio.agendado'

export type EventContextoTipo =
  | 'cotacao'
  | 'apolice'
  | 'sinistro'
  | 'endosso'
  | 'parcela'
  | 'usuario'
  | 'alerta'
  | 'renovacao'

export interface AppEvent<T = Record<string, unknown>> {
  /** UUID único do evento */
  id: string
  /** Tipo do evento */
  tipo: EventType
  /** Dados específicos do evento */
  payload: T
  /** Timestamp ISO de quando foi disparado */
  disparadoEm: string
  /** userId de quem disparou */
  disparadoPor: string
  /** Rastreabilidade: qual entidade gerou o evento */
  contextoEntidade: {
    tipo: EventContextoTipo
    id: string
  }
  /** Quantos handlers foram executados (preenchido após emit) */
  handlersExecutados?: number
}

// ─── Payloads tipados por evento ──────────────────────────────────────────────

export interface CotacaoCriadaPayload {
  cotacaoId: string
  cotacaoNumero: string
  seguradoNome: string
  produtoNome: string
  corretorId: string
  corretorNome: string
  corretoraId: string
}

export interface CotacaoAprovadaPayload {
  cotacaoId: string
  cotacaoNumero: string
  seguradoNome: string
  produtoNome: string
  premio: number
  corretorId: string
  corretorNome: string
  aprovadoPor: string
}

export interface CotacaoRecusadaPayload {
  cotacaoId: string
  cotacaoNumero: string
  seguradoNome: string
  produtoNome: string
  motivo: string
  corretorId: string
  corretorNome: string
}

export interface CotacaoComplementoPayload {
  cotacaoId: string
  cotacaoNumero: string
  seguradoNome: string
  produtoNome: string
  motivo: string
  corretorId: string
  corretorNome: string
}

export interface ApoliceEmitidaPayload {
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  produtoNome: string
  premioTotal: number
  vigenciaInicio: string
  vigenciaFim: string
  corretorId: string
  corretorNome: string
}

export interface ApoliceCanceladaPayload {
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  produtoNome: string
  motivo: string
  corretorId: string
  corretorNome: string
}

export interface ApoliceVencePayload {
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  produtoNome: string
  vigenciaFim: string
  diasRestantes: number
  corretorId: string
  corretorNome: string
  premioTotal: number
}

export interface EndossoSolicitadoPayload {
  endossoId: string
  endossoNumero: string
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  tipoEndosso: string
  corretorId: string
  corretorNome: string
}

export interface EndossoAprovadoPayload {
  endossoId: string
  endossoNumero: string
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  tipoEndosso: string
  corretorId: string
  corretorNome: string
  ajustePremio?: number
}

export interface EndossoRecusadoPayload {
  endossoId: string
  endossoNumero: string
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  tipoEndosso: string
  motivo: string
  corretorId: string
  corretorNome: string
}

export interface ParcelaGeradaPayload {
  parcelaId: string
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  numeroParcela: number
  totalParcelas: number
  valor: number
  vencimento: string
  corretorId: string
}

export interface ParcelaVencePayload {
  parcelaId: string
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  numeroParcela: number
  valor: number
  vencimento: string
  diasRestantes: number
  corretorId: string
}

export interface ParcelaVencidaPayload {
  parcelaId: string
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  numeroParcela: number
  valor: number
  vencimento: string
  diasAtraso: number
  corretorId: string
}

export interface ParcelaPagaPayload {
  parcelaId: string
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  numeroParcela: number
  totalParcelas: number
  valor: number
  dataPagamento: string
  corretorId: string
}

export interface SinistroAbertoPayload {
  sinistroId: string
  sinistroNumero: string
  apoliceId: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  produto: string
  tipoOcorrencia: string
  dataOcorrencia: string
  valorEstimado?: number
  corretorId: string
  corretorNome: string
  linkSinistro: string
}

export interface SinistroDocumentoPayload {
  sinistroId: string
  sinistroNumero: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  tipoDocumento: string
  observacao?: string
  corretorId: string
}

export interface SinistroMovimentacaoPayload {
  sinistroId: string
  sinistroNumero: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  statusAtual: string
  statusAnterior: string
  observacao?: string
  corretorId: string
}

export interface SinistroAprovadoPayload {
  sinistroId: string
  sinistroNumero: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  valorAprovado: number
  observacao?: string
  corretorId: string
}

export interface SinistroPagoPayload {
  sinistroId: string
  sinistroNumero: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  valorPago: number
  dataPagamento: string
  corretorId: string
}

export interface SinistroNegadoPayload {
  sinistroId: string
  sinistroNumero: string
  apoliceNumero: string
  seguradoNome: string
  seguradoId: string
  motivo: string
  corretorId: string
}

export interface UsuarioCriadoPayload {
  usuarioId: string
  usuarioNome: string
  usuarioEmail: string
  role: string
  corretoraId: string
  corretoraNome: string
  criadoPor: string
  criadoPorNome: string
}

export interface UsuarioDesativadoPayload {
  usuarioId: string
  usuarioNome: string
  usuarioEmail: string
  role: string
  desativadoPor: string
  desativadoPorNome: string
}

export interface PermissaoAlteradaPayload {
  usuarioId: string
  usuarioNome: string
  permissoesAntes: string[]
  permissoesDepois: string[]
  alteradoPor: string
  alteradoPorNome: string
}
