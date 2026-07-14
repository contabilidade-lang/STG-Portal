import type { EventType } from '../../../types/Event'

// ─── Template curto de notificação in-app ─────────────────────────────────────

export interface InAppTemplate {
  titulo: (payload: Record<string, unknown>) => string
  descricao: (payload: Record<string, unknown>) => string
  rotaDestino: (payload: Record<string, unknown>) => string
}

function brl(value: unknown): string {
  const n = Number(value) || 0
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
}

// ─── Mapa de templates por EventType ─────────────────────────────────────────

export const IN_APP_TEMPLATES: Record<EventType, InAppTemplate> = {
  // ── Cotações ────────────────────────────────────────────────────────────────
  'cotacao.criada': {
    titulo: p => `Nova cotação #${p.cotacaoNumero}`,
    descricao: p => `${p.seguradoNome} — ${p.produtoNome}. Corretor: ${p.corretorNome}.`,
    rotaDestino: p => `/cotacoes/${p.cotacaoId}`,
  },
  'cotacao.aprovada': {
    titulo: p => `Cotação #${p.cotacaoNumero} aprovada ✅`,
    descricao: p => `Prêmio: ${brl(p.premio)}. Gere a apólice quando desejar.`,
    rotaDestino: p => `/cotacoes/${p.cotacaoId}`,
  },
  'cotacao.recusada': {
    titulo: p => `Cotação #${p.cotacaoNumero} recusada`,
    descricao: p => `Motivo: ${p.motivo ?? 'não informado'}.`,
    rotaDestino: p => `/cotacoes/${p.cotacaoId}`,
  },
  'cotacao.complemento_solicitado': {
    titulo: p => `Complemento solicitado — Cotação #${p.cotacaoNumero}`,
    descricao: p => `${p.motivo ?? 'Informações adicionais necessárias.'}`,
    rotaDestino: p => `/cotacoes/${p.cotacaoId}`,
  },

  // ── Apólices ────────────────────────────────────────────────────────────────
  'apolice.emitida': {
    titulo: p => `Apólice ${p.apoliceNumero} emitida ✅`,
    descricao: p => `${p.seguradoNome} — ${p.produtoNome}. Vigência até ${p.vigenciaFim}.`,
    rotaDestino: p => `/apolices/${p.apoliceId}`,
  },
  'apolice.cancelada': {
    titulo: p => `Apólice ${p.apoliceNumero} cancelada`,
    descricao: p => `${p.seguradoNome}. Motivo: ${p.motivo ?? 'não informado'}.`,
    rotaDestino: p => `/apolices/${p.apoliceId}`,
  },
  'apolice.vence_em_60d': {
    titulo: p => `Renovação: Apólice ${p.apoliceNumero} vence em 60 dias`,
    descricao: p => `${p.seguradoNome} — ${p.produtoNome}. Inicie o processo de renovação.`,
    rotaDestino: p => `/renovacoes`,
  },
  'apolice.vence_em_30d': {
    titulo: p => `⚠️ Apólice ${p.apoliceNumero} vence em 30 dias`,
    descricao: p => `${p.seguradoNome}. Renove agora para evitar descoberto.`,
    rotaDestino: p => `/renovacoes`,
  },
  'apolice.vence_em_15d': {
    titulo: p => `🚨 Apólice ${p.apoliceNumero} vence em 15 dias`,
    descricao: p => `${p.seguradoNome}. Último aviso — ação urgente necessária.`,
    rotaDestino: p => `/renovacoes`,
  },

  // ── Endossos ────────────────────────────────────────────────────────────────
  'endosso.solicitado': {
    titulo: p => `Endosso solicitado — Apólice ${p.apoliceNumero}`,
    descricao: p => `${p.tipoEndosso}. Solicitante: ${p.corretorNome}.`,
    rotaDestino: p => `/apolices/${p.apoliceId}`,
  },
  'endosso.aprovado': {
    titulo: p => `Endosso aprovado — Apólice ${p.apoliceNumero} ✅`,
    descricao: p => `${p.tipoEndosso}. ${p.ajustePremio ? `Ajuste: ${brl(p.ajustePremio)}` : 'Sem ajuste de prêmio.'}`,
    rotaDestino: p => `/apolices/${p.apoliceId}`,
  },
  'endosso.recusado': {
    titulo: p => `Endosso recusado — Apólice ${p.apoliceNumero}`,
    descricao: p => `${p.tipoEndosso}. Motivo: ${p.motivo ?? 'não informado'}.`,
    rotaDestino: p => `/apolices/${p.apoliceId}`,
  },

  // ── Parcelas ────────────────────────────────────────────────────────────────
  'parcela.gerada': {
    titulo: p => `Parcela ${p.numeroParcela}/${p.totalParcelas} gerada`,
    descricao: p => `Apólice ${p.apoliceNumero} — ${brl(p.valor)}. Vence em ${p.vencimento}.`,
    rotaDestino: p => `/apolices/${p.apoliceId}`,
  },
  'parcela.vence_em_5d': {
    titulo: p => `⏰ Parcela ${p.numeroParcela} vence em 5 dias`,
    descricao: p => `Apólice ${p.apoliceNumero} — ${p.seguradoNome}. Valor: ${brl(p.valor)}.`,
    rotaDestino: p => `/financeiro`,
  },
  'parcela.vencida': {
    titulo: p => `🔴 Parcela ${p.numeroParcela} vencida há ${p.diasAtraso}d`,
    descricao: p => `Apólice ${p.apoliceNumero} — ${p.seguradoNome}. ${brl(p.valor)} em aberto.`,
    rotaDestino: p => `/financeiro`,
  },
  'parcela.paga': {
    titulo: p => `Parcela ${p.numeroParcela}/${p.totalParcelas} paga ✅`,
    descricao: p => `Apólice ${p.apoliceNumero}. ${brl(p.valor)} confirmado em ${p.dataPagamento}.`,
    rotaDestino: p => `/financeiro`,
  },

  // ── Sinistros ────────────────────────────────────────────────────────────────
  'sinistro.aberto': {
    titulo: p => `Sinistro ${p.sinistroNumero} aberto`,
    descricao: p => `${p.seguradoNome} — ${p.tipoOcorrencia}. Data: ${p.dataOcorrencia}.`,
    rotaDestino: p => `/sinistros/${p.sinistroId}`,
  },
  'sinistro.documento_solicitado': {
    titulo: p => `Documento solicitado — Sinistro ${p.sinistroNumero}`,
    descricao: p => `Tipo: ${p.tipoDocumento}. ${p.observacao ?? ''}`,
    rotaDestino: p => `/sinistros/${p.sinistroId}`,
  },
  'sinistro.documento_anexado': {
    titulo: p => `Documento anexado — Sinistro ${p.sinistroNumero}`,
    descricao: p => `${p.tipoDocumento} enviado por ${p.seguradoNome}.`,
    rotaDestino: p => `/sinistros/${p.sinistroId}`,
  },
  'sinistro.movimentacao': {
    titulo: p => `Sinistro ${p.sinistroNumero} atualizado`,
    descricao: p => `Status: ${p.statusAnterior} → ${p.statusAtual}. ${p.observacao ?? ''}`,
    rotaDestino: p => `/sinistros/${p.sinistroId}`,
  },
  'sinistro.aprovado': {
    titulo: p => `Sinistro ${p.sinistroNumero} aprovado ✅`,
    descricao: p => `Valor aprovado: ${brl(p.valorAprovado)}. Pagamento em processamento.`,
    rotaDestino: p => `/sinistros/${p.sinistroId}`,
  },
  'sinistro.pago': {
    titulo: p => `Sinistro ${p.sinistroNumero} pago ✅`,
    descricao: p => `${brl(p.valorPago)} depositado em ${p.dataPagamento}.`,
    rotaDestino: p => `/sinistros/${p.sinistroId}`,
  },
  'sinistro.negado': {
    titulo: p => `Sinistro ${p.sinistroNumero} negado`,
    descricao: p => `Motivo: ${p.motivo ?? 'não informado'}.`,
    rotaDestino: p => `/sinistros/${p.sinistroId}`,
  },

  // ── Sistema ──────────────────────────────────────────────────────────────────
  'usuario.criado': {
    titulo: p => `Novo usuário criado`,
    descricao: p => `${p.usuarioNome} (${p.role}) adicionado por ${p.criadoPorNome}.`,
    rotaDestino: p => `/gestao/usuarios`,
  },
  'usuario.desativado': {
    titulo: p => `Usuário desativado`,
    descricao: p => `${p.usuarioNome} (${p.role}) foi desativado por ${p.desativadoPorNome}.`,
    rotaDestino: p => `/gestao/usuarios`,
  },
  'permissao.alterada': {
    titulo: p => `Permissões alteradas`,
    descricao: p => `Permissões de ${p.usuarioNome} alteradas por ${p.alteradoPorNome}.`,
    rotaDestino: p => `/gestao/usuarios`,
  },
}
