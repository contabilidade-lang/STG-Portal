import { wrap, formatBRL, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  sinistroId: string; sinistroNumero: string; apoliceNumero: string
  seguradoNome: string; valorAprovado: number; observacao?: string
}

export const sinistroAprovadoTemplate = {
  nome: 'sinistro-aprovado',
  assunto: (p: Payload) => `✅ Sinistro ${p.sinistroNumero} aprovado — ${formatBRL(p.valorAprovado)}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Sinistro aprovado para pagamento!</h2>
    <p style="margin:0 0 24px;">${badgePill('APROVADO', '#059669')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      O sinistro <strong>${p.sinistroNumero}</strong> foi analisado e aprovado. O pagamento será processado em breve.
    </p>
    <div style="text-align:center;background:#f0fdf4;border:2px solid #86efac;border-radius:12px;padding:28px;margin:20px 0;">
      <p style="margin:0 0 4px;color:#166534;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Valor aprovado</p>
      <p style="margin:0;color:#166534;font-size:36px;font-weight:700;">${formatBRL(p.valorAprovado)}</p>
    </div>
    ${infoTable([
      ['Sinistro', p.sinistroNumero],
      ['Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
      ...(p.observacao ? [['Observação', p.observacao] as [string, string]] : []),
    ])}
    ${ctaButton('Acompanhar pagamento', `https://portal.stgseguros.com.br/sinistros/${p.sinistroId}`)}
  `, dest),
}
