// ─── Sinistro ────────────────────────────────────────────────────────────────

export type StatusSinistro = 'aviso' | 'regulacao' | 'aprovado' | 'pago' | 'negado' | 'reaberto'

export type TipoDocumentoSinistro =
  | 'Boletim de Ocorrência'
  | 'Nota Fiscal'
  | 'Laudo Pericial'
  | 'Orçamento'
  | 'Fotos'
  | 'Carta de Representação'
  | 'Declaração'
  | 'Contrato'
  | 'Outro'

export type StatusDocumento = 'recebido' | 'pendente' | 'rejeitado'

export interface DocumentoSinistro {
  readonly id: string
  readonly sinistroId: string
  readonly tipo: TipoDocumentoSinistro
  readonly nome: string
  readonly status: StatusDocumento
  readonly dataEnvio?: string   // ISO date
  readonly observacao?: string
  readonly url?: string
}

export type TipoEventoRegulacao =
  | 'aviso'
  | 'vistoria'
  | 'documentacao'
  | 'analise'
  | 'aprovacao'
  | 'negacao'
  | 'pagamento'
  | 'recurso'
  | 'encerramento'

export interface EventoRegulacao {
  readonly id: string
  readonly sinistroId: string
  readonly data: string           // ISO date
  readonly tipo: TipoEventoRegulacao
  readonly titulo: string
  readonly descricao: string
  readonly responsavelNome: string
  readonly internal: boolean      // evento interno (backoffice) ou visível ao corretor
}

export interface Sinistro {
  readonly id: string
  readonly numero: string
  readonly apoliceId: string
  readonly apoliceNumero: string
  readonly seguradoNome: string
  readonly dataAviso: string        // ISO date
  readonly dataOcorrencia: string   // ISO date
  readonly tipoOcorrencia: string
  readonly localOcorrencia?: string
  readonly status: StatusSinistro
  readonly valorReserva: number
  readonly valorPago: number
  readonly franquiaAplicada: number
  readonly reguladorNome?: string
  readonly observacoes?: string
  readonly criadoEm: string
}
