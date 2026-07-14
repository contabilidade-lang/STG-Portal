import type { AppEvent } from '../../../types/Event'
import { useAuditoriaStore } from '../../../stores/auditoria.store'
import type { AuditoriaAcao, AuditoriaEntidade } from '../../../mocks/auditoria.mock'

// ─── Mapeamento EventType → (acao, entidade) ──────────────────────────────────

type AuditMapping = { acao: AuditoriaAcao; entidade: AuditoriaEntidade }

const EVENT_TO_AUDIT: Partial<Record<string, AuditMapping>> = {
  'cotacao.criada': { acao: 'cotacao.solicitar_complemento', entidade: 'Cotação' },
  'cotacao.aprovada': { acao: 'cotacao.aprovar', entidade: 'Cotação' },
  'cotacao.recusada': { acao: 'cotacao.recusar', entidade: 'Cotação' },
  'cotacao.complemento_solicitado': { acao: 'cotacao.solicitar_complemento', entidade: 'Cotação' },
  'apolice.emitida': { acao: 'apolice.emitir', entidade: 'Apólice' },
  'apolice.cancelada': { acao: 'apolice.cancelar', entidade: 'Apólice' },
  'apolice.vence_em_60d': { acao: 'apolice.emitir', entidade: 'Apólice' },
  'apolice.vence_em_30d': { acao: 'apolice.emitir', entidade: 'Apólice' },
  'apolice.vence_em_15d': { acao: 'apolice.emitir', entidade: 'Apólice' },
  'endosso.solicitado': { acao: 'apolice.endosso', entidade: 'Apólice' },
  'endosso.aprovado': { acao: 'apolice.endosso', entidade: 'Apólice' },
  'endosso.recusado': { acao: 'apolice.endosso', entidade: 'Apólice' },
  'parcela.gerada': { acao: 'relatorio.exportar', entidade: 'Relatório' },
  'parcela.vence_em_5d': { acao: 'relatorio.exportar', entidade: 'Relatório' },
  'parcela.vencida': { acao: 'relatorio.exportar', entidade: 'Relatório' },
  'parcela.paga': { acao: 'relatorio.exportar', entidade: 'Relatório' },
  'sinistro.aberto': { acao: 'sinistro.aprovar', entidade: 'Sinistro' },
  'sinistro.documento_solicitado': { acao: 'sinistro.aprovar', entidade: 'Sinistro' },
  'sinistro.documento_anexado': { acao: 'sinistro.aprovar', entidade: 'Sinistro' },
  'sinistro.movimentacao': { acao: 'sinistro.aprovar', entidade: 'Sinistro' },
  'sinistro.aprovado': { acao: 'sinistro.aprovar', entidade: 'Sinistro' },
  'sinistro.pago': { acao: 'sinistro.pagar', entidade: 'Sinistro' },
  'sinistro.negado': { acao: 'sinistro.negar', entidade: 'Sinistro' },
  'usuario.criado': { acao: 'usuario.criar', entidade: 'Usuário' },
  'usuario.desativado': { acao: 'usuario.desativar', entidade: 'Usuário' },
  'permissao.alterada': { acao: 'usuario.permissao', entidade: 'Usuário' },
}

function descricaoEvento(event: AppEvent): string {
  const p = event.payload as Record<string, string>
  const ctx = event.contextoEntidade

  switch (event.tipo) {
    case 'cotacao.aprovada': return `Cotação #${p.cotacaoNumero ?? ctx.id} aprovada — ${p.seguradoNome}`
    case 'cotacao.recusada': return `Cotação #${p.cotacaoNumero ?? ctx.id} recusada — ${p.motivo}`
    case 'cotacao.criada': return `Cotação #${p.cotacaoNumero ?? ctx.id} criada para ${p.seguradoNome}`
    case 'cotacao.complemento_solicitado': return `Complemento solicitado para cotação #${p.cotacaoNumero ?? ctx.id}`
    case 'apolice.emitida': return `Apólice ${p.apoliceNumero ?? ctx.id} emitida — ${p.seguradoNome}`
    case 'apolice.cancelada': return `Apólice ${p.apoliceNumero ?? ctx.id} cancelada`
    case 'apolice.vence_em_60d': return `Apólice ${p.apoliceNumero ?? ctx.id} vence em 60 dias`
    case 'apolice.vence_em_30d': return `Apólice ${p.apoliceNumero ?? ctx.id} vence em 30 dias`
    case 'apolice.vence_em_15d': return `Apólice ${p.apoliceNumero ?? ctx.id} vence em 15 dias`
    case 'endosso.solicitado': return `Endosso solicitado para apólice ${p.apoliceNumero}`
    case 'endosso.aprovado': return `Endosso ${p.endossoNumero} aprovado`
    case 'endosso.recusado': return `Endosso ${p.endossoNumero} recusado — ${p.motivo}`
    case 'parcela.gerada': return `Parcela ${p.numeroParcela}/${p.totalParcelas} gerada — apólice ${p.apoliceNumero}`
    case 'parcela.vence_em_5d': return `Parcela ${p.numeroParcela} vence em 5 dias — apólice ${p.apoliceNumero}`
    case 'parcela.vencida': return `Parcela ${p.numeroParcela} vencida há ${p.diasAtraso} dias — apólice ${p.apoliceNumero}`
    case 'parcela.paga': return `Parcela ${p.numeroParcela}/${p.totalParcelas} paga — apólice ${p.apoliceNumero}`
    case 'sinistro.aberto': return `Sinistro ${p.sinistroNumero ?? ctx.id} aberto — ${p.tipoOcorrencia}`
    case 'sinistro.aprovado': return `Sinistro ${p.sinistroNumero ?? ctx.id} aprovado`
    case 'sinistro.pago': return `Sinistro ${p.sinistroNumero ?? ctx.id} pago`
    case 'sinistro.negado': return `Sinistro ${p.sinistroNumero ?? ctx.id} negado — ${p.motivo}`
    case 'sinistro.movimentacao': return `Sinistro ${p.sinistroNumero} atualizado: ${p.statusAnterior} → ${p.statusAtual}`
    case 'sinistro.documento_solicitado': return `Documento solicitado para sinistro ${p.sinistroNumero}`
    case 'sinistro.documento_anexado': return `Documento anexado ao sinistro ${p.sinistroNumero}`
    case 'usuario.criado': return `Usuário ${p.usuarioNome} (${p.role}) criado`
    case 'usuario.desativado': return `Usuário ${p.usuarioNome} desativado`
    case 'permissao.alterada': return `Permissões de ${p.usuarioNome} alteradas`
    default: return `Evento ${event.tipo} — entidade ${ctx.tipo} #${ctx.id}`
  }
}

export async function auditHandler(event: AppEvent): Promise<void> {
  // Auditoria sempre registra — independente de preferências
  const mapping = EVENT_TO_AUDIT[event.tipo]
  if (!mapping) return

  const { addEntry } = useAuditoriaStore.getState()
  const payload = event.payload as Record<string, string>

  addEntry({
    usuarioId: event.disparadoPor,
    usuarioNome: payload.corretorNome ?? payload.criadoPorNome ?? payload.aprovadoPor ?? 'Sistema',
    usuarioRole: payload.role ?? 'sistema',
    acao: mapping.acao,
    entidade: mapping.entidade,
    entidadeId: event.contextoEntidade.id,
    entidadeDesc: descricaoEvento(event),
    detalhes: JSON.stringify(event.payload).slice(0, 200),
  })
}
