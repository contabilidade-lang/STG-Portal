import { wrap, formatBRL, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  cotacaoId: string; cotacaoNumero: string; seguradoNome: string
  produtoNome: string; premio: number; corretorNome: string; aprovadoPor: string
}

export const cotacaoAprovadaTemplate = {
  nome: 'cotacao-aprovada',
  assunto: (p: Payload) => `✅ Cotação #${p.cotacaoNumero} aprovada — ${p.seguradoNome}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Cotação aprovada!</h2>
    <p style="color:#059669;font-size:14px;margin:0 0 24px;">${badgePill('APROVADA', '#059669')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      A cotação <strong>#${p.cotacaoNumero}</strong> foi aprovada pelo backoffice. Você já pode gerar a apólice e iniciar a emissão.
    </p>
    ${infoTable([
      ['Segurado', p.seguradoNome],
      ['Produto', p.produtoNome],
      ['Prêmio estimado', formatBRL(p.premio)],
      ['Aprovado por', p.aprovadoPor],
    ])}
    ${ctaButton('Ver cotação e emitir apólice', `https://portal.stgseguros.com.br/cotacoes/${p.cotacaoId}`, '#059669')}
    <p style="color:#6b7280;font-size:13px;margin-top:24px;">
      A aprovação é válida por 30 dias. Emita a apólice dentro do prazo para garantir as condições negociadas.
    </p>
  `, dest),
}
