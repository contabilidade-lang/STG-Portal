import { wrap, formatBRL, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  endossoId: string; endossoNumero: string; apoliceId: string; apoliceNumero: string
  seguradoNome: string; tipoEndosso: string; corretorNome: string; ajustePremio?: number
}

export const endossoAprovadoTemplate = {
  nome: 'endosso-aprovado',
  assunto: (p: Payload) => `✅ Endosso aprovado — Apólice ${p.apoliceNumero}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Endosso aprovado</h2>
    <p style="margin:0 0 24px;">${badgePill('APROVADO', '#059669')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      O endosso solicitado para a apólice <strong>${p.apoliceNumero}</strong> foi aprovado. As alterações já estão em vigor.
    </p>
    ${infoTable([
      ['Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
      ['Tipo de endosso', p.tipoEndosso],
      ...(p.ajustePremio ? [['Ajuste de prêmio', formatBRL(p.ajustePremio)] as [string, string]] : []),
      ['Corretor', p.corretorNome],
    ])}
    ${ctaButton('Ver apólice atualizada', `https://portal.stgseguros.com.br/apolices/${p.apoliceId}`)}
  `, dest),
}
