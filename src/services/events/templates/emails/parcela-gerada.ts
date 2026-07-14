import { wrap, formatBRL, formatDate, infoTable, ctaButton } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  parcelaId: string; apoliceId: string; apoliceNumero: string
  seguradoNome: string; numeroParcela: number; totalParcelas: number
  valor: number; vencimento: string
}

export const parcelaGeradaTemplate = {
  nome: 'parcela-gerada',
  assunto: (p: Payload) => `📄 Parcela ${p.numeroParcela}/${p.totalParcelas} disponível — Apólice ${p.apoliceNumero}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 24px;font-size:22px;">Nova parcela disponível para pagamento</h2>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      A parcela <strong>${p.numeroParcela} de ${p.totalParcelas}</strong> da sua apólice está disponível para pagamento.
    </p>
    ${infoTable([
      ['Apólice', p.apoliceNumero],
      ['Parcela', `${p.numeroParcela}/${p.totalParcelas}`],
      ['Valor', formatBRL(p.valor)],
      ['Vencimento', formatDate(p.vencimento)],
    ])}
    <div style="background-color:#eff6ff;border-left:4px solid #3b82f6;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#1e40af;font-size:14px;line-height:1.5;">
        💡 Pague até o vencimento para manter sua cobertura ativa sem interrupções.
      </p>
    </div>
    ${ctaButton('Acessar boleto', `https://portal.stgseguros.com.br/apolices/${p.apoliceId}`, '#3b82f6')}
  `, dest),
}
