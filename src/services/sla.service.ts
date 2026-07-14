// ─── Serviço de SLA (Fase 7) ──────────────────────────────────────────────────
import { MOCK_COTACOES } from '../mocks/cotacoes.mock'
import { MOCK_SINISTROS } from '../mocks/sinistros.mock'
import { MOCK_APOLICES } from '../mocks/apolices.mock'
import type { SlaItem } from '../types/Sla'

function delay(ms = 200) {
  return new Promise<void>(r => setTimeout(r, ms))
}

function horasCorridas(isoFrom: string): number {
  const diff = Date.now() - new Date(isoFrom).getTime()
  return Math.round(diff / 3_600_000)
}

function calcStatus(horas: number, slaHoras: number): SlaItem['status'] {
  const pct = (horas / slaHoras) * 100
  if (pct >= 100) return 'estourado'
  if (pct >= 70)  return 'aproximando'
  return 'ok'
}

// SLA configurados por tipo (horas)
const SLA_HORAS = {
  cotacao_subscricao: 72,    // 3 dias
  sinistro_regulacao: 168,   // 7 dias por etapa
  documento_solicitado: 48,  // 2 dias
  endosso_aprovacao: 24,     // 1 dia
  conversa_resposta: 48,     // 2 dias
}

export async function listSlaItems(filtros?: {
  tipo?: SlaItem['tipo']
  status?: SlaItem['status']
  corretorId?: string
}): Promise<SlaItem[]> {
  await delay(200)

  const items: SlaItem[] = []

  // 1. Cotações em subscrição
  for (const cot of MOCK_COTACOES.filter(c => c.status === 'em_subscricao')) {
    const horas = horasCorridas(cot.criadoEm + 'T08:00:00Z')
    const sla   = SLA_HORAS.cotacao_subscricao
    const pct   = Math.round((horas / sla) * 100)
    items.push({
      id: `sla-cot-${cot.id}`,
      tipo: 'cotacao_subscricao',
      entidadeTipo: 'cotacao',
      entidadeId: cot.id,
      titulo: `Cotação ${cot.numero} — ${cot.seguradoNome}`,
      descricao: `Aguardando análise de subscrição — ${cot.produtoNome}`,
      responsavelAtual: 'backoffice',
      corretorId: cot.corretorId,
      paradoDesde: cot.criadoEm + 'T08:00:00Z',
      slaEmHoras: sla,
      horasCorridas: horas,
      pctUsado: pct,
      status: calcStatus(horas, sla),
      rotaDestino: `/gestao/subscricao/${cot.id}`,
    })
  }

  // 2. Sinistros em regulação / aviso
  for (const sin of MOCK_SINISTROS.filter(s => s.status === 'regulacao' || s.status === 'aviso')) {
    const horas = horasCorridas(sin.dataAviso + 'T08:00:00Z')
    const sla   = SLA_HORAS.sinistro_regulacao
    const pct   = Math.round((horas / sla) * 100)

    const apl = MOCK_APOLICES.find(a => a.id === sin.apoliceId)
    items.push({
      id: `sla-sin-${sin.id}`,
      tipo: 'sinistro_regulacao',
      entidadeTipo: 'sinistro',
      entidadeId: sin.id,
      titulo: `Sinistro ${sin.numero} — ${sin.seguradoNome}`,
      descricao: `${sin.tipoOcorrencia} — status: ${sin.status}`,
      responsavelAtual: 'backoffice',
      corretorId: apl?.corretorId,
      paradoDesde: sin.dataAviso + 'T08:00:00Z',
      slaEmHoras: sla,
      horasCorridas: horas,
      pctUsado: pct,
      status: calcStatus(horas, sla),
      rotaDestino: `/sinistros/${sin.id}`,
    })
  }

  let result = items

  if (filtros?.tipo) result = result.filter(i => i.tipo === filtros.tipo)
  if (filtros?.status) result = result.filter(i => i.status === filtros.status)
  if (filtros?.corretorId) result = result.filter(i => i.corretorId === filtros.corretorId)

  // Ordenar: estourados primeiro, depois aproximando, depois ok; dentro de cada grupo por horas corridas desc
  return result.sort((a, b) => {
    const ord = { estourado: 0, aproximando: 1, ok: 2 }
    if (ord[a.status] !== ord[b.status]) return ord[a.status] - ord[b.status]
    return b.horasCorridas - a.horasCorridas
  })
}

export function countEstourados(items: SlaItem[]): number {
  return items.filter(i => i.status === 'estourado').length
}
