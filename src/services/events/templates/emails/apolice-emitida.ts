import { wrap, formatBRL, formatDate, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  apoliceId: string; apoliceNumero: string; seguradoNome: string
  produtoNome: string; premioTotal: number; vigenciaInicio: string; vigenciaFim: string
  corretorNome: string
}

export const apoliceEmitidaTemplate = {
  nome: 'apolice-emitida',
  assunto: (p: Payload) => `🎉 Apólice ${p.apoliceNumero} emitida — ${p.seguradoNome}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Apólice emitida com sucesso!</h2>
    <p style="margin:0 0 24px;">${badgePill('ATIVA', '#059669')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      ${dest.role === 'segurado_mock'
        ? `Sua apólice foi emitida com sucesso. O corretor <strong>${p.corretorNome}</strong> encaminhará os documentos originais em breve.`
        : `A apólice <strong>${p.apoliceNumero}</strong> foi emitida com sucesso para o segurado abaixo.`
      }
    </p>
    ${infoTable([
      ['Número da Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
      ['Produto', p.produtoNome],
      ['Prêmio total', formatBRL(p.premioTotal)],
      ['Vigência início', formatDate(p.vigenciaInicio)],
      ['Vigência fim', formatDate(p.vigenciaFim)],
      ['Corretor', p.corretorNome],
    ])}
    <div style="background-color:#f0fdf4;border-left:4px solid #059669;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#166534;font-size:14px;line-height:1.5;">
        ✅ A cobertura está ativa a partir de <strong>${formatDate(p.vigenciaInicio)}</strong>. Em caso de sinistro, entre em contato imediatamente com seu corretor.
      </p>
    </div>
    ${ctaButton('Ver apólice completa', `https://portal.stgseguros.com.br/apolices/${p.apoliceId}`)}
  `, dest),
}
