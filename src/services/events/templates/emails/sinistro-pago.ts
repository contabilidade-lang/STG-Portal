import { wrap, formatBRL, formatDate, infoTable, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  sinistroId: string; sinistroNumero: string; apoliceNumero: string
  seguradoNome: string; valorPago: number; dataPagamento: string
}

export const sinistroPagoTemplate = {
  nome: 'sinistro-pago',
  assunto: (p: Payload) => `💰 Pagamento efetuado — Sinistro ${p.sinistroNumero}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Pagamento do sinistro efetuado</h2>
    <p style="margin:0 0 24px;">${badgePill('PAGO', '#059669')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      O pagamento do sinistro <strong>${p.sinistroNumero}</strong> foi processado com sucesso.
    </p>
    <div style="text-align:center;background:#f0fdf4;border:2px solid #86efac;border-radius:12px;padding:28px;margin:20px 0;">
      <p style="margin:0 0 4px;color:#166534;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Valor pago</p>
      <p style="margin:0 0 8px;color:#166534;font-size:36px;font-weight:700;">${formatBRL(p.valorPago)}</p>
      <p style="margin:0;color:#166534;font-size:14px;">Data: ${formatDate(p.dataPagamento)}</p>
    </div>
    ${infoTable([
      ['Sinistro', p.sinistroNumero],
      ['Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
      ['Valor pago', formatBRL(p.valorPago)],
      ['Data do pagamento', formatDate(p.dataPagamento)],
    ])}
    <p style="color:#6b7280;font-size:13px;margin-top:24px;line-height:1.6;">
      O comprovante de pagamento estará disponível no portal em até 24 horas. Em caso de dúvidas, entre em contato com seu corretor.
    </p>
  `, dest),
}
