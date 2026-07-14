import { wrap, formatBRL, formatDate, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  sinistroId: string; sinistroNumero: string; apoliceId: string; apoliceNumero: string
  seguradoNome: string; produto: string; tipoOcorrencia: string
  dataOcorrencia: string; valorEstimado?: number; corretorNome: string; linkSinistro: string
}

export const sinistroAbertoTemplate = {
  nome: 'sinistro-aberto',
  assunto: (p: Payload) => `📋 Sinistro ${p.sinistroNumero} registrado — ${p.seguradoNome}`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">
      ${dest.role === 'segurado_mock' ? 'Confirmação: Sinistro registrado' : `Sinistro ${p.sinistroNumero} aberto`}
    </h2>
    <p style="margin:0 0 24px;">${badgePill('EM ANÁLISE', '#f59e0b')}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      ${dest.role === 'segurado_mock'
        ? `Registramos a abertura do sinistro <strong>${p.sinistroNumero}</strong>. Nossa equipe já iniciou a análise. Você receberá atualizações a cada movimentação.`
        : `O sinistro <strong>${p.sinistroNumero}</strong> foi aberto e está aguardando análise da equipe de regulação.`
      }
    </p>
    ${infoTable([
      ['Número do sinistro', p.sinistroNumero],
      ['Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
      ['Produto', p.produto],
      ['Tipo de ocorrência', p.tipoOcorrencia],
      ['Data da ocorrência', formatDate(p.dataOcorrencia)],
      ...(p.valorEstimado ? [['Valor estimado', formatBRL(p.valorEstimado)] as [string, string]] : []),
      ['Corretor', p.corretorNome],
    ])}
    <div style="background-color:#fffbeb;border-left:4px solid #f59e0b;padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:#92400e;font-size:14px;line-height:1.5;">
        📌 Documentos necessários serão solicitados em breve. Mantenha todos os comprovantes e laudos disponíveis para agilizar o processo.
      </p>
    </div>
    ${ctaButton('Acompanhar sinistro', `https://portal.stgseguros.com.br${p.linkSinistro}`)}
  `, dest),
}
