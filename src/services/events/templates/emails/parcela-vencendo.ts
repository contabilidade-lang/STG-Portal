import { wrap, formatBRL, formatDate, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  parcelaId: string; apoliceId: string; apoliceNumero: string
  seguradoNome: string; numeroParcela: number; valor: number
  vencimento: string; diasRestantes: number
}

export const parcelaVencendoTemplate = {
  nome: 'parcela-vencendo',
  assunto: (p: Payload) => `⏰ Parcela ${p.numeroParcela} vence em ${p.diasRestantes} dias — ${p.apoliceNumero}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Lembrete de vencimento</h2>
    <p style="margin:0 0 24px;">${badgePill(`VENCE EM ${p.diasRestantes} DIAS`, '#f59e0b')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      A parcela <strong>${p.numeroParcela}</strong> da apólice <strong>${p.apoliceNumero}</strong> vence em <strong>${p.diasRestantes} dias</strong>. Efetue o pagamento para manter sua cobertura ativa.
    </p>
    ${infoTable([
      ['Apólice', p.apoliceNumero],
      ['Parcela', String(p.numeroParcela)],
      ['Valor', formatBRL(p.valor)],
      ['Vencimento', formatDate(p.vencimento)],
      ['Segurado', p.seguradoNome],
    ])}
    <div style="background-color:#fffbeb;border-left:4px solid #f59e0b;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#92400e;font-size:14px;line-height:1.5;">
        ⚠️ O não pagamento até o vencimento pode acarretar na suspensão da cobertura. Em caso de dúvidas, entre em contato com seu corretor.
      </p>
    </div>
    ${ctaButton('Pagar agora', `https://portal.stgseguros.com.br/apolices/${p.apoliceId}`, '#f59e0b')}
  `, dest),
}
