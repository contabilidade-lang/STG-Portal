import { wrap, formatBRL, formatDate, infoTable, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  parcelaId: string; apoliceId: string; apoliceNumero: string
  seguradoNome: string; numeroParcela: number; totalParcelas: number
  valor: number; dataPagamento: string
}

export const parcelaPagaTemplate = {
  nome: 'parcela-paga',
  assunto: (p: Payload) => `✅ Pagamento confirmado — Parcela ${p.numeroParcela}/${p.totalParcelas} da apólice ${p.apoliceNumero}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Pagamento confirmado!</h2>
    <p style="margin:0 0 24px;">${badgePill('PAGA', '#059669')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      O pagamento da parcela <strong>${p.numeroParcela} de ${p.totalParcelas}</strong> foi confirmado. Sua cobertura permanece ativa.
    </p>
    ${infoTable([
      ['Apólice', p.apoliceNumero],
      ['Parcela', `${p.numeroParcela}/${p.totalParcelas}`],
      ['Valor pago', formatBRL(p.valor)],
      ['Data do pagamento', formatDate(p.dataPagamento)],
    ])}
    <div style="background-color:#f0fdf4;border-left:4px solid #059669;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#166534;font-size:14px;line-height:1.5;">
        ✅ Obrigado pelo pagamento em dia. Sua cobertura está garantida. Guarde este comprovante para seus registros.
      </p>
    </div>
  `, dest),
}
