import { wrap, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

const STATUS_LABELS: Record<string, string> = {
  aviso: 'Aviso', regulacao: 'Em regulação', aprovado: 'Aprovado',
  pago: 'Pago', negado: 'Negado', reaberto: 'Reaberto',
}

const STATUS_COLORS: Record<string, string> = {
  aviso: '#f59e0b', regulacao: '#3b82f6', aprovado: '#059669',
  pago: '#059669', negado: '#dc2626', reaberto: '#8b5cf6',
}

interface Payload {
  sinistroId: string; sinistroNumero: string; apoliceNumero: string
  seguradoNome: string; statusAtual: string; statusAnterior: string; observacao?: string
}

export const sinistroMovimentacaoTemplate = {
  nome: 'sinistro-movimentacao',
  assunto: (p: Payload) => `🔄 Sinistro ${p.sinistroNumero} atualizado — ${STATUS_LABELS[p.statusAtual] ?? p.statusAtual}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Sinistro movimentado</h2>
    <p style="margin:0 0 24px;">${badgePill(STATUS_LABELS[p.statusAtual] ?? p.statusAtual, STATUS_COLORS[p.statusAtual] ?? '#6b7280')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      O sinistro <strong>${p.sinistroNumero}</strong> foi atualizado. Veja o que mudou:
    </p>
    <div style="display:flex;align-items:center;gap:12px;margin:20px 0;padding:16px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;">
      <span style="background:#e2e8f0;color:#64748b;font-size:13px;font-weight:600;padding:4px 12px;border-radius:20px;">${STATUS_LABELS[p.statusAnterior] ?? p.statusAnterior}</span>
      <span style="color:#94a3b8;font-size:20px;font-weight:300;">→</span>
      <span style="background:${STATUS_COLORS[p.statusAtual] ?? '#6b7280'};color:#fff;font-size:13px;font-weight:600;padding:4px 12px;border-radius:20px;">${STATUS_LABELS[p.statusAtual] ?? p.statusAtual}</span>
    </div>
    ${p.observacao ? `<div style="background-color:#f0f9ff;border-left:4px solid #0ea5e9;padding:16px;border-radius:4px;margin:16px 0;"><p style="margin:0;color:#0c4a6e;font-size:14px;line-height:1.5;"><strong>Observação:</strong> ${p.observacao}</p></div>` : ''}
    ${infoTable([
      ['Sinistro', p.sinistroNumero],
      ['Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
    ])}
    ${ctaButton('Ver histórico completo', `https://portal.stgseguros.com.br/sinistros/${p.sinistroId}`)}
  `, dest),
}
