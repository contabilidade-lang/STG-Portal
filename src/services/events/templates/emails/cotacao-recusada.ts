import { wrap, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  cotacaoId: string; cotacaoNumero: string; seguradoNome: string
  produtoNome: string; motivo: string; corretorNome: string
}

export const cotacaoRecusadaTemplate = {
  nome: 'cotacao-recusada',
  assunto: (p: Payload) => `❌ Cotação #${p.cotacaoNumero} recusada — ${p.seguradoNome}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Cotação não aprovada</h2>
    <p style="margin:0 0 24px;">${badgePill('RECUSADA', '#dc2626')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      Informamos que a cotação <strong>#${p.cotacaoNumero}</strong> não foi aprovada pela nossa equipe de subscrição após análise técnica do risco apresentado.
    </p>
    ${infoTable([
      ['Segurado', p.seguradoNome],
      ['Produto', p.produtoNome],
      ['Motivo da recusa', p.motivo],
    ])}
    <div style="background-color:#fef3c7;border-left:4px solid #f59e0b;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#92400e;font-size:14px;line-height:1.5;">
        <strong>O que fazer agora?</strong> Entre em contato com a equipe de subscrição para entender os critérios e verificar se há possibilidade de reapresentação com ajustes no risco.
      </p>
    </div>
    ${ctaButton('Ver detalhes da cotação', `https://portal.stgseguros.com.br/cotacoes/${p.cotacaoId}`, '#dc2626')}
  `, dest),
}
