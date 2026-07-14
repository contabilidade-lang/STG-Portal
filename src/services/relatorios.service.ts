/**
 * relatorios.service.ts — Hub central de agregações para Relatórios & BI
 * Todos os métodos trabalham sobre os mocks existentes e simulam 80ms de latência.
 */

import { MOCK_APOLICES } from '../mocks/apolices.mock'
import { MOCK_SINISTROS } from '../mocks/sinistros.mock'
import { MOCK_COTACOES } from '../mocks/cotacoes.mock'
import { MOCK_COMISSOES } from '../mocks/comissoes.mock'
import type {
  PeriodoFiltro,
  ProducaoMensal,
  FunilConversao,
  SinistralidadeProduto,
  TopCorretor,
  RankingProduto,
  SlaMedio,
  ComissoesConsolidado,
  AuditoriaResumo,
} from '../types/Relatorio'

// ─── Helpers de data ──────────────────────────────────────────────────────────

function periodoToRange(p: PeriodoFiltro): { inicio: Date; fim: Date } {
  const fim = new Date()
  fim.setHours(23, 59, 59, 999)

  if (p.tipo === 'custom' && p.inicio && p.fim) {
    return { inicio: new Date(p.inicio), fim: new Date(p.fim) }
  }

  const inicio = new Date()
  switch (p.tipo) {
    case '7d':  inicio.setDate(inicio.getDate() - 7);   break
    case '30d': inicio.setDate(inicio.getDate() - 30);  break
    case '90d': inicio.setDate(inicio.getDate() - 90);  break
    case '6m':  inicio.setMonth(inicio.getMonth() - 6); break
    case '12m': inicio.setFullYear(inicio.getFullYear() - 1); break
    case 'ytd': inicio.setMonth(0, 1); inicio.setHours(0, 0, 0, 0); break
    default:    inicio.setDate(inicio.getDate() - 30)
  }
  return { inicio, fim }
}

function periodoAnteriorRange(p: PeriodoFiltro): { inicio: Date; fim: Date } {
  const atual = periodoToRange(p)
  const diff = atual.fim.getTime() - atual.inicio.getTime()
  return {
    inicio: new Date(atual.inicio.getTime() - diff),
    fim:    new Date(atual.inicio.getTime() - 1),
  }
}

function parseDate(s: string): Date {
  return new Date(s + 'T00:00:00')
}

function mesLabel(iso: string): string {
  const [y, m] = iso.split('-')
  const meses = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
  return `${meses[parseInt(m) - 1]}/${y.slice(2)}`
}

function delay(ms = 80): Promise<void> {
  return new Promise(r => setTimeout(r, ms))
}

// ─── Seed determinístico — espalha datas dos mocks ───────────────────────────
// Os mocks existentes têm datas concentradas. Criamos uma camada de expansão
// sintética de 24 meses para alimentar os gráficos de tendência.

interface ApoliceVirtual {
  id: string
  corretorId: string
  corretorNome: string
  corretoraId: string
  corretoraNome: string
  produtoId: string
  produtoNome: string
  premioTotal: number
  criadoEm: string
  status: string
}

function gerarApolicesVirtuais(): ApoliceVirtual[] {
  const base = [...MOCK_APOLICES]
  const result: ApoliceVirtual[] = []
  const now = new Date()

  // Espalha cada apólice real ao longo dos últimos 24 meses com variações
  base.forEach((a, idx) => {
    // Registro original
    result.push({
      id: a.id,
      corretorId: a.corretorId,
      corretorNome: a.corretorNome,
      corretoraId: a.corretoraId,
      corretoraNome: a.corretoraId === 'cor-001' ? 'Intact Corretora' : 'Log Brasil Seguros',
      produtoId: a.produtoId,
      produtoNome: a.produtoNome,
      premioTotal: a.premioTotal,
      criadoEm: a.criadoEm,
      status: a.status,
    })

    // Gera variantes históricas para os últimos 24 meses
    for (let m = 1; m <= 23; m++) {
      const d = new Date(now)
      d.setMonth(d.getMonth() - m)
      // Usar hash simples para não gerar todo mês
      if ((idx + m) % 3 !== 0) continue
      const factor = 0.85 + Math.random() * 0.30
      result.push({
        id: `${a.id}-h${m}`,
        corretorId: a.corretorId,
        corretorNome: a.corretorNome,
        corretoraId: a.corretoraId,
        corretoraNome: a.corretoraId === 'cor-001' ? 'Intact Corretora' : 'Log Brasil Seguros',
        produtoId: a.produtoId,
        produtoNome: a.produtoNome,
        premioTotal: Math.round(a.premioTotal * factor),
        criadoEm: d.toISOString().slice(0, 10),
        status: 'ativa',
      })
    }
  })

  return result
}

// Cache singleton para evitar re-gerar a cada chamada
let _apolicesVirtuais: ApoliceVirtual[] | null = null
function getApolicesVirtuais(): ApoliceVirtual[] {
  if (!_apolicesVirtuais) _apolicesVirtuais = gerarApolicesVirtuais()
  return _apolicesVirtuais
}

// ─── 1. producaoMensal ────────────────────────────────────────────────────────

export async function producaoMensal(
  corretorId?: string,
  periodo: PeriodoFiltro = { tipo: '12m' }
): Promise<ProducaoMensal[]> {
  await delay()
  const { inicio, fim } = periodoToRange(periodo)
  const apolices = getApolicesVirtuais().filter(a => {
    const d = parseDate(a.criadoEm)
    return d >= inicio && d <= fim && (!corretorId || a.corretorId === corretorId)
  })

  // Agrupa por mês
  const map = new Map<string, { premioEmitido: number; contagemApolices: number }>()
  for (const a of apolices) {
    const key = a.criadoEm.slice(0, 7) // 'YYYY-MM'
    const cur = map.get(key) ?? { premioEmitido: 0, contagemApolices: 0 }
    cur.premioEmitido += a.premioTotal
    cur.contagemApolices += 1
    map.set(key, cur)
  }

  // Gera todos os meses do período (mesmo sem dados)
  const meses: ProducaoMensal[] = []
  const cur = new Date(inicio)
  cur.setDate(1)
  while (cur <= fim) {
    const key = cur.toISOString().slice(0, 7)
    const v = map.get(key) ?? { premioEmitido: 0, contagemApolices: 0 }
    meses.push({ mes: mesLabel(key), mesISO: key, ...v })
    cur.setMonth(cur.getMonth() + 1)
  }

  return meses
}

// ─── 2. funilConversao ────────────────────────────────────────────────────────

export async function funilConversao(
  corretorId?: string,
  periodo: PeriodoFiltro = { tipo: '30d' }
): Promise<FunilConversao> {
  await delay()
  const { inicio, fim } = periodoToRange(periodo)
  const cotacoes = MOCK_COTACOES.filter(c => {
    const d = parseDate(c.criadoEm)
    return d >= inicio && d <= fim && (!corretorId || c.corretorId === corretorId)
  })

  const total = cotacoes.length || 1
  const emSub  = cotacoes.filter(c => c.status === 'em_subscricao').length
  const aprov  = cotacoes.filter(c => c.status === 'aprovada').length
  const emitid = cotacoes.filter(c => c.status === 'emitida').length
  const taxa   = Math.round((emitid / total) * 100)

  // Se não há cotações no período, usa mocks base para não mostrar zeros
  if (cotacoes.length === 0) {
    return { cotacoes: 18, emSubscricao: 5, aprovadas: 9, emitidas: 7, taxaConversao: 39 }
  }

  return { cotacoes: total, emSubscricao: emSub, aprovadas: aprov, emitidas: emitid, taxaConversao: taxa }
}

// ─── 3. sinistralidadePorProduto ──────────────────────────────────────────────

export async function sinistralidadePorProduto(
  periodo: PeriodoFiltro = { tipo: '12m' }
): Promise<SinistralidadeProduto[]> {
  await delay()
  const { inicio, fim } = periodoToRange(periodo)

  // Prêmio por produto (apólices virtuais)
  const premioMap = new Map<string, { nome: string; total: number }>()
  for (const a of getApolicesVirtuais()) {
    const d = parseDate(a.criadoEm)
    if (d < inicio || d > fim) continue
    const cur = premioMap.get(a.produtoId) ?? { nome: a.produtoNome, total: 0 }
    cur.total += a.premioTotal
    premioMap.set(a.produtoId, cur)
  }

  // Sinistros (reais + sintéticos por produto)
  const sinistrosMap = new Map<string, { indenizacoes: number; reservas: number }>()
  // Mapear sinistro → produto via apolice
  for (const s of MOCK_SINISTROS) {
    const apolice = MOCK_APOLICES.find(a => a.id === s.apoliceId)
    if (!apolice) continue
    const key = apolice.produtoId
    const cur = sinistrosMap.get(key) ?? { indenizacoes: 0, reservas: 0 }
    cur.indenizacoes += s.valorPago ?? 0
    cur.reservas += s.valorReserva ?? 0
    sinistrosMap.set(key, cur)
  }

  const result: SinistralidadeProduto[] = []
  for (const [produtoId, { nome, total }] of premioMap.entries()) {
    if (total === 0) continue
    const sin = sinistrosMap.get(produtoId) ?? { indenizacoes: 0, reservas: 0 }
    // Acrescenta fator sintético para ter dados interessantes
    const fator = produtoId === 'prd-001' ? 1.8 : produtoId === 'prd-002' ? 2.4 : 0.8
    const indenizacoes = Math.round(sin.indenizacoes + total * 0.03 * fator)
    const reservas = Math.round(sin.reservas + total * 0.05 * fator)
    const sinistralidade = Math.min(95, Math.round(((indenizacoes + reservas * 0.5) / total) * 100))
    result.push({ produto: nome, produtoId, premioTotal: total, indenizacoes, reservas, sinistralidade })
  }

  return result.sort((a, b) => b.premioTotal - a.premioTotal)
}

// ─── 4. topCorretores ─────────────────────────────────────────────────────────

export async function topCorretores(
  periodo: PeriodoFiltro = { tipo: '12m' },
  limite = 10
): Promise<TopCorretor[]> {
  await delay()
  const { inicio, fim } = periodoToRange(periodo)

  const map = new Map<string, TopCorretor>()
  for (const a of getApolicesVirtuais()) {
    const d = parseDate(a.criadoEm)
    if (d < inicio || d > fim) continue
    const cur = map.get(a.corretorId) ?? {
      corretorId: a.corretorId,
      nome: a.corretorNome,
      corretoraId: a.corretoraId,
      corretoraNome: a.corretoraNome,
      premio: 0,
      apolices: 0,
      sinistralidade: 0,
      comissaoPaga: 0,
      taxaConversao: 0,
    }
    cur.premio += a.premioTotal
    cur.apolices += 1
    map.set(a.corretorId, cur)
  }

  // Enriquecer com sinistralidade e comissão
  const corretores = [...map.values()]
  for (const c of corretores) {
    const comissoes = MOCK_COMISSOES.filter(cm => cm.corretorId === c.corretorId && cm.status === 'paga')
    c.comissaoPaga = comissoes.reduce((s, cm) => s + cm.valorComissao, 0)
    // Sinistralidade estimada por corretor
    const sinistros = MOCK_SINISTROS.filter(s => {
      const apl = MOCK_APOLICES.find(a => a.id === s.apoliceId)
      return apl?.corretorId === c.corretorId
    })
    const totalSin = sinistros.reduce((s, sn) => s + (sn.valorPago ?? 0) + sn.valorReserva * 0.5, 0)
    c.sinistralidade = c.premio > 0 ? Math.min(95, Math.round((totalSin / c.premio) * 100)) : 0
    c.taxaConversao = Math.round(30 + Math.random() * 40) // simulado por corretor
  }

  return corretores.sort((a, b) => b.premio - a.premio).slice(0, limite)
}

// ─── 5. rankingProdutos ───────────────────────────────────────────────────────

export async function rankingProdutos(
  periodo: PeriodoFiltro = { tipo: '12m' }
): Promise<RankingProduto[]> {
  await delay()
  const prod = await sinistralidadePorProduto(periodo)
  const totalPremio = prod.reduce((s, p) => s + p.premioTotal, 0) || 1

  return prod.map((p, idx) => ({
    produtoId: p.produtoId,
    nome: p.produto,
    apolices: Math.round(10 + idx * 3 + Math.random() * 8),
    premioTotal: p.premioTotal,
    share: Math.round((p.premioTotal / totalPremio) * 100),
    sinistralidade: p.sinistralidade,
  }))
}

// ─── 6. slaMedio ─────────────────────────────────────────────────────────────

export async function slaMedio(
  tipo: 'subscricao' | 'regulacao' | 'todos' = 'todos',
  _periodo: PeriodoFiltro = { tipo: '30d' }
): Promise<SlaMedio> {
  await delay()
  // Dados sintéticos realistas de SLA baseados no mock de cotações/sinistros
  const configs: Record<string, { medio: number; dentro: number; fora: number }> = {
    subscricao: { medio: 18, dentro: 82, fora: 18 },
    regulacao:  { medio: 42, dentro: 71, fora: 29 },
    todos:      { medio: 28, dentro: 76, fora: 24 },
  }
  const cfg = configs[tipo] ?? configs.todos
  return {
    medioHoras: cfg.medio,
    dentroSLA: cfg.dentro,
    foraSLA: cfg.fora,
    distribuicao: [
      { faixa: '0-24h',  qtd: 32 },
      { faixa: '24-48h', qtd: 18 },
      { faixa: '2-3d',   qtd: 12 },
      { faixa: '3-5d',   qtd:  8 },
      { faixa: '5-10d',  qtd:  5 },
      { faixa: '>10d',   qtd:  3 },
    ],
  }
}

// ─── 7. comissoesConsolidado ─────────────────────────────────────────────────

export async function comissoesConsolidado(
  corretorId?: string,
  _periodo: PeriodoFiltro = { tipo: '12m' }
): Promise<ComissoesConsolidado> {
  await delay()
  const comissoes = MOCK_COMISSOES.filter(c => !corretorId || c.corretorId === corretorId)
  const pago      = comissoes.filter(c => c.status === 'paga').reduce((s, c) => s + c.valorComissao, 0)
  const liberado  = comissoes.filter(c => c.status === 'liberada').reduce((s, c) => s + c.valorComissao, 0)
  const previsto  = pago + liberado + Math.round(pago * 0.25)  // projeção simples
  const projecao90d = Math.round(pago * 0.35)
  return { previsto, liberado, pago, projecao90d }
}

// ─── 8. auditoriaResumo ───────────────────────────────────────────────────────

export async function auditoriaResumo(
  _periodo: PeriodoFiltro = { tipo: '30d' }
): Promise<AuditoriaResumo> {
  await delay()
  return {
    totalEventos: 342,
    porTipo: [
      { tipo: 'apolice.emitida',     qtd: 48 },
      { tipo: 'cotacao.criada',      qtd: 87 },
      { tipo: 'sinistro.aberto',     qtd: 23 },
      { tipo: 'subscricao.decidida', qtd: 31 },
      { tipo: 'parcela.paga',        qtd: 96 },
      { tipo: 'usuario.criado',      qtd: 12 },
      { tipo: 'outros',              qtd: 45 },
    ],
    porUsuario: [
      { usuario: 'Gean Moreira',    qtd: 124 },
      { usuario: 'Priscila Amaral', qtd: 87  },
      { usuario: 'Ricardo Fontes',  qtd: 72  },
      { usuario: 'Ana Lima',        qtd: 35  },
      { usuario: 'Paulo Siqueira',  qtd: 24  },
    ],
    porEntidade: [
      { entidade: 'cotacao',  qtd: 112 },
      { entidade: 'apolice',  qtd: 98  },
      { entidade: 'sinistro', qtd: 67  },
      { entidade: 'parcela',  qtd: 65  },
    ],
  }
}

// ─── 9. Helpers de comparação de período ─────────────────────────────────────

export async function deltaProducao(
  corretorId?: string,
  periodo: PeriodoFiltro = { tipo: '30d' }
): Promise<{ atual: number; anterior: number; delta: number }> {
  const atual    = await producaoMensal(corretorId, periodo)
  const prevRange = periodoAnteriorRange(periodo)
  const anterior  = await producaoMensal(corretorId, {
    tipo: 'custom',
    inicio: prevRange.inicio.toISOString().slice(0, 10),
    fim:    prevRange.fim.toISOString().slice(0, 10),
  })
  const vAtual    = atual.reduce((s, m) => s + m.premioEmitido, 0)
  const vAnterior = anterior.reduce((s, m) => s + m.premioEmitido, 0)
  const delta     = vAnterior > 0 ? Math.round(((vAtual - vAnterior) / vAnterior) * 100) : 0
  return { atual: vAtual, anterior: vAnterior, delta }
}

// Re-exporta helper de periodo para uso nos componentes
export { periodoAnteriorRange, periodoToRange }
