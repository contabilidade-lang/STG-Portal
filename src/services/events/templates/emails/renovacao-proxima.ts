import { wrap, formatBRL, formatDate, infoTable, ctaButton, badgePill } from './_baseLayout'
import type { BaseRecipient } from './_baseLayout'

interface Payload {
  apoliceId: string; apoliceNumero: string; seguradoNome: string
  produtoNome: string; vigenciaFim: string; diasRestantes: number
  corretorNome: string; premioTotal: number
}

function urgencyBadge(dias: number): string {
  if (dias <= 15) return badgePill(`🚨 VENCE EM ${dias} DIAS`, '#dc2626')
  if (dias <= 30) return badgePill(`⚠️ VENCE EM ${dias} DIAS`, '#f59e0b')
  return badgePill(`ℹ️ VENCE EM ${dias} DIAS`, '#3b82f6')
}

function urgencyColor(dias: number): string {
  if (dias <= 15) return '#dc2626'
  if (dias <= 30) return '#f59e0b'
  return '#3b82f6'
}

function urgencyBg(dias: number): string {
  if (dias <= 15) return '#fef2f2'
  if (dias <= 30) return '#fffbeb'
  return '#eff6ff'
}

function urgencyText(dias: number): string {
  if (dias <= 15) return `🚨 Atenção máxima! A apólice vence em apenas ${dias} dias. Renove imediatamente para garantir a continuidade da cobertura sem interrupção.`
  if (dias <= 30) return `⚠️ A apólice vence em ${dias} dias. Inicie o processo de renovação o quanto antes para não perder a cobertura.`
  return `💡 Informativo antecipado: a apólice vence em ${dias} dias. Você já pode iniciar o processo de renovação para garantir as melhores condições.`
}

export const renovacaoProximaTemplate = {
  nome: 'renovacao-proxima',
  assunto: (p: Payload) => `${p.diasRestantes <= 15 ? '🚨' : p.diasRestantes <= 30 ? '⚠️' : 'ℹ️'} Renovação necessária — Apólice ${p.apoliceNumero} vence em ${p.diasRestantes} dias`,
  render: (p: Payload, dest: BaseRecipient) => wrap(`
    <h2 style="color:#1e3a5f;margin:0 0 8px;font-size:22px;">Aviso de renovação de apólice</h2>
    <p style="margin:0 0 24px;">${urgencyBadge(p.diasRestantes)}</p>
    <p style="color:#374151;font-size:15px;margin:0 0 20px;">Olá, <strong>${dest.nome}</strong>!</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
      A apólice <strong>${p.apoliceNumero}</strong> do segurado <strong>${p.seguradoNome}</strong> está próxima do vencimento.
    </p>
    ${infoTable([
      ['Número da Apólice', p.apoliceNumero],
      ['Segurado', p.seguradoNome],
      ['Produto', p.produtoNome],
      ['Vencimento', formatDate(p.vigenciaFim)],
      ['Dias restantes', `${p.diasRestantes} dias`],
      ['Prêmio atual', formatBRL(p.premioTotal)],
      ['Corretor', p.corretorNome],
    ])}
    <div style="background-color:${urgencyBg(p.diasRestantes)};border-left:4px solid ${urgencyColor(p.diasRestantes)};padding:16px;border-radius:4px;margin:20px 0;">
      <p style="margin:0;color:${urgencyColor(p.diasRestantes)};font-size:14px;line-height:1.5;">${urgencyText(p.diasRestantes)}</p>
    </div>
    ${ctaButton('Iniciar renovação', `https://portal.stgseguros.com.br/renovacoes`, urgencyColor(p.diasRestantes))}
  `, dest),
}
