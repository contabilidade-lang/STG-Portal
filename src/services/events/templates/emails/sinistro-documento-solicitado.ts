import { wrap, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  sinistroId: string; sinistroNumero: string; apoliceNumero: string
  seguradoNome: string; tipoDocumento: string; observacao?: string
}

export const sinistroDocumentoSolicitadoTemplate = {
  nome: 'sinistro-documento-solicitado',
  assunto: (p: Payload) => `📎 Documento necessário — Sinistro ${p.sinistroNumero}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Documento solicitado</h2>
    <p style="margin:0 0 24px;">${badgePill('PENDENTE', '#f59e0b')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      Nossa equipe de regulação precisa do seguinte documento para prosseguir com a análise do sinistro <strong>${p.sinistroNumero}</strong>:
    </p>
    <div style="background-color:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:20px;margin:20px 0;">
      <p style="margin:0 0 8px;color:#1e40af;font-size:14px;font-weight:600;">Documento solicitado:</p>
      <p style="margin:0 0 12px;color:#1e3a5f;font-size:18px;font-weight:700;">${p.tipoDocumento}</p>
      ${p.observacao ? `<p style="margin:0;color:#374151;font-size:14px;line-height:1.5;">${p.observacao}</p>` : ''}
    </div>
    ${infoTable([
      ['Sinistro', p.sinistroNumero],
      ['Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
    ])}
    ${ctaButton('Enviar documento', `https://portal.stgseguros.com.br/sinistros/${p.sinistroId}`, '#f59e0b')}
    <p style="color:#6b7280;font-size:13px;margin-top:24px;">
      O envio rápido do documento agiliza significativamente o processo de regulação. Arquivos aceitos: PDF, JPG, PNG (máx. 10MB por arquivo).
    </p>
  `, dest),
}
