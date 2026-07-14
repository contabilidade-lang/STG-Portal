// ─── Barrel de templates de e-mail ───────────────────────────────────────────

import { cotacaoAprovadaTemplate } from './cotacao-aprovada'
import { cotacaoRecusadaTemplate } from './cotacao-recusada'
import { cotacaoComplementoTemplate } from './cotacao-complemento'
import { apoliceEmitidaTemplate } from './apolice-emitida'
import { apoliceCanceladaTemplate } from './apolice-cancelada'
import { endossoAprovadoTemplate } from './endosso-aprovado'
import { parcelaGeradaTemplate } from './parcela-gerada'
import { parcelaVencendoTemplate } from './parcela-vencendo'
import { parcelaVencidaTemplate } from './parcela-vencida'
import { parcelaPagaTemplate } from './parcela-paga'
import { sinistroAbertoTemplate } from './sinistro-aberto'
import { sinistroDocumentoSolicitadoTemplate } from './sinistro-documento-solicitado'
import { sinistroMovimentacaoTemplate } from './sinistro-movimentacao'
import { sinistroAprovadoTemplate } from './sinistro-aprovado'
import { sinistroPagoTemplate } from './sinistro-pago'
import { sinistroNegadoTemplate } from './sinistro-negado'
import { renovacaoProximaTemplate } from './renovacao-proxima'

export type EmailTemplate<P = Record<string, unknown>> = {
  nome: string
  assunto: (payload: P) => string
  render: (payload: P, destinatario: { nome: string; role: string; emailDestino: string }) => string
}

// ─── Registro global de templates ────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const EMAIL_TEMPLATES: Record<string, EmailTemplate<any>> = {
  'cotacao-aprovada': cotacaoAprovadaTemplate,
  'cotacao-recusada': cotacaoRecusadaTemplate,
  'cotacao-complemento': cotacaoComplementoTemplate,
  'apolice-emitida': apoliceEmitidaTemplate,
  'apolice-cancelada': apoliceCanceladaTemplate,
  'endosso-aprovado': endossoAprovadoTemplate,
  'parcela-gerada': parcelaGeradaTemplate,
  'parcela-vencendo': parcelaVencendoTemplate,
  'parcela-vencida': parcelaVencidaTemplate,
  'parcela-paga': parcelaPagaTemplate,
  'sinistro-aberto': sinistroAbertoTemplate,
  'sinistro-documento-solicitado': sinistroDocumentoSolicitadoTemplate,
  'sinistro-movimentacao': sinistroMovimentacaoTemplate,
  'sinistro-aprovado': sinistroAprovadoTemplate,
  'sinistro-pago': sinistroPagoTemplate,
  'sinistro-negado': sinistroNegadoTemplate,
  'renovacao-proxima': renovacaoProximaTemplate,
}

export function getEmailTemplate(nome: string): EmailTemplate | undefined {
  return EMAIL_TEMPLATES[nome]
}

export { EMAIL_TEMPLATES }
