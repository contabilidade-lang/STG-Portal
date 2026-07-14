import { wrap, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  sinistroId: string; sinistroNumero: string; apoliceNumero: string
  seguradoNome: string; motivo: string
}

export const sinistroNegadoTemplate = {
  nome: 'sinistro-negado',
  assunto: (p: Payload) => `❌ Sinistro ${p.sinistroNumero} não aprovado — ${p.seguradoNome}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Sinistro não aprovado</h2>
    <p style="margin:0 0 24px;">${badgePill('NEGADO', '#dc2626')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      Após análise detalhada pela nossa equipe técnica, informamos que o sinistro <strong>${p.sinistroNumero}</strong> não foi aprovado para indenização.
    </p>
    ${infoTable([
      ['Sinistro', p.sinistroNumero],
      ['Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
    ])}
    <div style="background-color:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:20px;margin:20px 0;">
      <p style="margin:0 0 8px;color:#991b1b;font-size:14px;font-weight:600;">Motivo da negativa:</p>
      <p style="margin:0;color:#7f1d1d;font-size:14px;line-height:1.6;">${p.motivo}</p>
    </div>
    <div style="background-color:#fffbeb;border-left:4px solid #f59e0b;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#92400e;font-size:14px;line-height:1.5;">
        📋 <strong>Direito de recurso:</strong> Caso discorde da decisão, você tem até 30 dias para apresentar recurso com novos documentos ou esclarecimentos. Entre em contato com seu corretor.
      </p>
    </div>
    ${ctaButton('Solicitar revisão', `https://portal.stgseguros.com.br/sinistros/${p.sinistroId}`, '#f59e0b')}
  `, dest),
}
