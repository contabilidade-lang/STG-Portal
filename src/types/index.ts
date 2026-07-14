// ─── Barrel — re-exporta todos os tipos do domínio ───────────────────────────

export type { Role, Permission, UserRole, User, Corretora as UserCorretora, ROLE_PERMISSIONS } from './User'
export { ROLE_PERMISSIONS } from './User'
export type { Corretora } from './Corretora'
export type { TipoPessoa, EnderecoSegurado, ContatoSegurado, Segurado } from './Segurado'
export type { RamoProduto, CoberturaTipo, Produto } from './Produto'
export type { StatusApolice, Cobertura, EventoTimeline, Apolice } from './Apolice'
export type { StatusParcela, Parcela } from './Parcela'
export type { TipoEndosso, StatusEndosso, Endosso } from './Endosso'
export type {
  StatusSinistro,
  TipoDocumentoSinistro,
  StatusDocumento,
  DocumentoSinistro,
  TipoEventoRegulacao,
  EventoRegulacao,
  Sinistro,
} from './Sinistro'
export type { StatusComissao, Comissao } from './Comissao'
export type { StatusCotacao, DadosWizardCotacao, Cotacao } from './Cotacao'

// ─── Legado (Sprint 1/2) — mantidos para não quebrar páginas existentes ──────
export type QuoteStatus = 'em_analise' | 'liberada' | 'emitida' | 'declinada' | 'rascunho'
export type PolicyStatus = 'vigente' | 'a_renovar' | 'endossada' | 'sinistrada' | 'cancelada'
export type EndorsementStatus = 'solicitado' | 'em_analise' | 'emitido' | 'recusado'
export type ClaimStatus = 'aberto' | 'em_regulacao' | 'aguarda_docs' | 'pago' | 'recusado'
export type ClaimGravity = 'critico' | 'alto' | 'medio' | 'baixo'

export interface Quote {
  id: string
  numero: string
  cliente: string
  cnpj: string
  produto: string
  numeroProposta?: string
  status: QuoteStatus
  criadoEm: string
  premio: number
}

export interface Policy {
  id: string
  numero: string
  cliente: string
  cnpj: string
  produto: string
  status: PolicyStatus
  vigenciaInicio: string
  vigenciaFim: string
  diasRestantes: number
  premio: number
  lmi: number
  comissao: number
  parcelas: number
}

export interface Endorsement {
  id: string
  numero: string
  apolice: string
  cliente: string
  tipo: string
  status: EndorsementStatus
  dataSolicitacao: string
  impactoPremio: number
}

export interface Claim {
  id: string
  numero: string
  apolice: string
  cliente: string
  tipoOcorrencia: string
  dataOcorrencia: string
  gravidade: ClaimGravity
  status: ClaimStatus
  valorSinistrado: number
  reservaTecnica: number
  valorPago: number
}
