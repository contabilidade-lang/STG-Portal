import { wrap, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  cotacaoId: string; cotacaoNumero: string; seguradoNome: string
  produtoNome: string; motivo: string
}

export const cotacaoComplementoTemplate = {
  nome: 'cotacao-complemento',
  assunto: (p: Payload) => `📋 Complemento necessário — Cotação #${p.cotacaoNumero}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Informações adicionais necessárias</h2>
    <p style="margin:0 0 24px;">${badgePill('AGUARDANDO COMPLEMENTO', '#f59e0b')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      Nossa equipe de subscrição está analisando a cotação <strong>#${p.cotacaoNumero}</strong> e precisa de informações adicionais para continuar o processo.
    </p>
    ${infoTable([
      ['Segurado', p.seguradoNome],
      ['Produto', p.produtoNome],
    ])}
    <div style="background-color:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:20px;margin:20px 0;">
      <p style="margin:0 0 8px;color:#1e40af;font-size:14px;font-weight:600;">Informação solicitada:</p>
      <p style="margin:0;color:#1e3a5f;font-size:15px;line-height:1.6;">${p.motivo}</p>
    </div>
    ${ctaButton('Completar cotação', `https://portal.stgseguros.com.br/cotacoes/${p.cotacaoId}`, '#f59e0b')}
    <p style="color:#6b7280;font-size:13px;margin-top:24px;">
      Responda o quanto antes — cotações aguardando complemento por mais de 15 dias podem ser arquivadas automaticamente.
    </p>
  `, dest),
}
