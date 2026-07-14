import { wrap, formatBRL, formatDate, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  parcelaId: string; apoliceId: string; apoliceNumero: string
  seguradoNome: string; numeroParcela: number; valor: number
  vencimento: string; diasAtraso: number
}

export const parcelaVencidaTemplate = {
  nome: 'parcela-vencida',
  assunto: (p: Payload) => `🔴 Parcela ${p.numeroParcela} VENCIDA — Apólice ${p.apoliceNumero}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#dc2626;margin:0 0 8px;font-size:22px;">Parcela vencida — ação necessária</h2>
    <p style="margin:0 0 24px;">${badgePill(`${p.diasAtraso} DIA${p.diasAtraso > 1 ? 'S' : ''} EM ATRASO`, '#dc2626')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      A parcela <strong>${p.numeroParcela}</strong> da apólice <strong>${p.apoliceNumero}</strong> está vencida há <strong>${p.diasAtraso} dia${p.diasAtraso > 1 ? 's' : ''}</strong>. Regularize o pagamento o quanto antes.
    </p>
    ${infoTable([
      ['Apólice', p.apoliceNumero],
      ['Parcela', String(p.numeroParcela)],
      ['Valor', formatBRL(p.valor)],
      ['Vencimento original', formatDate(p.vencimento)],
      ['Dias em atraso', String(p.diasAtraso)],
    ])}
    <div style="background-color:#fef2f2;border-left:4px solid #dc2626;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#991b1b;font-size:14px;line-height:1.5;">
        🚨 <strong>Atenção:</strong> A cobertura pode estar suspensa devido ao atraso. Verifique com seu corretor a situação atual da apólice antes de qualquer sinistro.
      </p>
    </div>
    ${ctaButton('Regularizar pagamento', `https://portal.stgseguros.com.br/apolices/${p.apoliceId}`, '#dc2626')}
  `, dest),
}
