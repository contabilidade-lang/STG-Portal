// ─── Serviço de Alertas / Anti-Fraude (Fase 7) ───────────────────────────────
import { MOCK_SINISTROS } from '../mocks/sinistros.mock'
import { MOCK_APOLICES } from '../mocks/apolices.mock'
import { MOCK_COTACOES } from '../mocks/cotacoes.mock'
import type { Alerta, TipoAlerta } from '../types/Alerta'
import { useAlertasStore } from '../stores/alertas.store'

function isoSubtractMonths(months: number): string {
  const d = new Date()
  d.setMonth(d.getMonth() - months)
  return d.toISOString()
}

let _idSeq = 1
function nextId(): string { return `alt-${String(_idSeq++).padStart(3, '0')}` }

// ─── Regras built-in ─────────────────────────────────────────────────────────

function regra_multiplos_sinistros(): Alerta[] {
  const corte = isoSubtractMonths(12)
  const porSegurado = new Map<string, typeof MOCK_SINISTROS[number][]>()

  for (const sin of MOCK_SINISTROS) {
    if (sin.dataAviso < corte) continue
    const apl = MOCK_APOLICES.find(a => a.id === sin.apoliceId)
    if (!apl) continue
    const arr = porSegurado.get(apl.seguradoId) ?? []
    arr.push(sin)
    porSegurado.set(apl.seguradoId, arr)
  }

  const alertas: Alerta[] = []
  for (const [segId, sins] of porSegurado) {
    if (sins.length < 2) continue
    const apl = MOCK_APOLICES.find(a => a.seguradoId === segId)
    alertas.push({
      id: nextId(),
      tipo: 'multiplos_sinistros_curto_periodo' as TipoAlerta,
      severidade: sins.length >= 3 ? 'alta' : 'media',
      entidadeTipo: 'sinistro',
      entidadeId: sins[0].id,
      entidadeLabel: `Segurado: ${apl?.seguradoNome ?? segId}`,
      descricao: `${sins.length} sinistros abertos nos últimos 12 meses`,
      evidencias: sins.map(s => `Sinistro ${s.numero} — ${s.tipoOcorrencia} (${s.dataAviso})`),
      detectadoEm: new Date().toISOString(),
      status: 'ativo',
    })
  }
  return alertas
}

function regra_sinistro_alto_valor(): Alerta[] {
  const alertas: Alerta[] = []
  for (const sin of MOCK_SINISTROS) {
    const apl = MOCK_APOLICES.find(a => a.id === sin.apoliceId)
    if (!apl) continue
    const premioAnual = apl.premioTotal
    if (sin.valorReserva <= 0) continue
    const relativo = sin.valorReserva / premioAnual
    if (relativo < 0.5) continue
    alertas.push({
      id: nextId(),
      tipo: 'sinistro_alto_valor_relativo' as TipoAlerta,
      severidade: relativo >= 2 ? 'critica' : relativo >= 1 ? 'alta' : 'media',
      entidadeTipo: 'sinistro',
      entidadeId: sin.id,
      entidadeLabel: `Sinistro: ${sin.numero}`,
      descricao: `Valor da reserva (${(relativo * 100).toFixed(0)}% do prêmio anual)`,
      evidencias: [
        `Reserva: R$${sin.valorReserva.toLocaleString('pt-BR')}`,
        `Prêmio anual apólice: R$${premioAnual.toLocaleString('pt-BR')}`,
        `Ratio sinistro/prêmio: ${(relativo * 100).toFixed(1)}%`,
      ],
      detectadoEm: new Date().toISOString(),
      status: 'ativo',
    })
  }
  return alertas
}

function regra_sinistralidade_alta(): Alerta[] {
  const alertas: Alerta[] = []
  const porSegurado = new Map<string, { premioTotal: number; valorSinistros: number; nome: string }>()

  for (const apl of MOCK_APOLICES) {
    const prev = porSegurado.get(apl.seguradoId) ?? { premioTotal: 0, valorSinistros: 0, nome: apl.seguradoNome }
    prev.premioTotal += apl.premioTotal
    porSegurado.set(apl.seguradoId, prev)
  }

  for (const sin of MOCK_SINISTROS) {
    const apl = MOCK_APOLICES.find(a => a.id === sin.apoliceId)
    if (!apl) continue
    const prev = porSegurado.get(apl.seguradoId)
    if (!prev) continue
    prev.valorSinistros += sin.valorPago + (sin.status === 'regulacao' ? sin.valorReserva : 0)
  }

  for (const [segId, dados] of porSegurado) {
    if (dados.premioTotal === 0) continue
    const sinistralidade = (dados.valorSinistros / dados.premioTotal) * 100
    if (sinistralidade < 80) continue
    alertas.push({
      id: nextId(),
      tipo: 'sinistralidade_alta' as TipoAlerta,
      severidade: sinistralidade >= 100 ? 'critica' : 'alta',
      entidadeTipo: 'cotacao',
      entidadeId: segId,
      entidadeLabel: `Segurado: ${dados.nome}`,
      descricao: `Sinistralidade acumulada ${sinistralidade.toFixed(1)}%`,
      evidencias: [
        `Prêmio total: R$${dados.premioTotal.toLocaleString('pt-BR')}`,
        `Sinistros pagos + reservas: R$${dados.valorSinistros.toLocaleString('pt-BR')}`,
        `Sinistralidade: ${sinistralidade.toFixed(1)}%`,
      ],
      detectadoEm: new Date().toISOString(),
      status: 'ativo',
    })
  }
  return alertas
}

function regra_cnae_novo_segurado(): Alerta[] {
  const alertas: Alerta[] = []
  const PRODUTOS_ALTO_RISCO = new Set(['prd-001', 'prd-003'])

  for (const cot of MOCK_COTACOES) {
    if (!PRODUTOS_ALTO_RISCO.has(cot.produtoId)) continue
    if (cot.status !== 'em_subscricao' && cot.status !== 'aprovada') continue
    const apolicesSegurado = MOCK_APOLICES.filter(a => a.seguradoId === cot.seguradoId)
    if (apolicesSegurado.length > 0) continue  // não é novo
    alertas.push({
      id: nextId(),
      tipo: 'cnae_alto_risco_novo_segurado' as TipoAlerta,
      severidade: 'baixa',
      entidadeTipo: 'cotacao',
      entidadeId: cot.id,
      entidadeLabel: `Cotação: ${cot.numero} — ${cot.seguradoNome}`,
      descricao: `Novo segurado solicitando produto de alto risco`,
      evidencias: [
        `Produto: ${cot.produtoNome}`,
        `Sem histórico de apólices anteriores nesta seguradora`,
        `Prêmio estimado: R$${(cot.premioEstimado ?? 0).toLocaleString('pt-BR')}`,
      ],
      detectadoEm: new Date().toISOString(),
      status: 'ativo',
    })
  }
  return alertas
}

// ─── rodarDeteccoes ───────────────────────────────────────────────────────────

export async function rodarDeteccoes(): Promise<Alerta[]> {
  _idSeq = 1

  const todos: Alerta[] = [
    ...regra_multiplos_sinistros(),
    ...regra_sinistro_alto_valor(),
    ...regra_sinistralidade_alta(),
    ...regra_cnae_novo_segurado(),
  ]

  useAlertasStore.getState().setAlertas(todos)
  return todos
}

export function listAlertas(filtros?: {
  tipo?: Alerta['tipo']
  severidade?: Alerta['severidade']
  status?: Alerta['status']
}): Alerta[] {
  let result = useAlertasStore.getState().alertas
  if (filtros?.tipo)       result = result.filter(a => a.tipo === filtros.tipo)
  if (filtros?.severidade) result = result.filter(a => a.severidade === filtros.severidade)
  if (filtros?.status)     result = result.filter(a => a.status === filtros.status)
  return result.sort((a, b) => {
    const ord = { critica: 0, alta: 1, media: 2, baixa: 3 }
    return ord[a.severidade] - ord[b.severidade]
  })
}

export function marcarEmAnalise(id: string, responsavelId: string) {
  useAlertasStore.getState().marcarEmAnalise(id, responsavelId)
}

export function descartar(id: string, observacao: string) {
  useAlertasStore.getState().descartar(id, observacao)
}

export async function confirmar(id: string, observacoes: string, responsavelId: string) {
  useAlertasStore.getState().confirmar(id, observacoes, responsavelId)
  const { eventBus: eb } = await import('./events/eventBus')
  await eb.emit(
    'alerta.confirmado',
    { alertaId: id, observacoes },
    { tipo: 'alerta', id },
    responsavelId,
  )
}
