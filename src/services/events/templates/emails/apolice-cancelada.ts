import { wrap, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  apoliceId: string; apoliceNumero: string; seguradoNome: string
  produtoNome: string; motivo: string; corretorNome: string
}

export const apoliceCanceladaTemplate = {
  nome: 'apolice-cancelada',
  assunto: (p: Payload) => `⛔ Apólice ${p.apoliceNumero} cancelada — ${p.seguradoNome}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Apólice cancelada</h2>
    <p style="margin:0 0 24px;">${badgePill('CANCELADA', '#dc2626')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      Informamos que a apólice <strong>${p.apoliceNumero}</strong> foi cancelada. A cobertura encerrou-se imediatamente após o cancelamento.
    </p>
    ${infoTable([
      ['Número da Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
      ['Produto', p.produtoNome],
      ['Motivo', p.motivo],
      ['Corretor', p.corretorNome],
    ])}
    <div style="background-color:#fef2f2;border-left:4px solid #dc2626;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#991b1b;font-size:14px;line-height:1.5;">
        ⚠️ O segurado não está mais coberto. Se desejar reativar a cobertura, entre em contato com seu corretor para iniciar uma nova cotação.
      </p>
    </div>
    ${ctaButton('Falar com o corretor', `https://portal.stgseguros.com.br/apolices/${p.apoliceId}`, '#dc2626')}
  `, dest),
}
