// ─── Serviço de Sinistralidade e Perfil de Corretor (Fase 7) ─────────────────
import { MOCK_SINISTROS } from '../mocks/sinistros.mock'
import { MOCK_APOLICES } from '../mocks/apolices.mock'
import { MOCK_COTACOES } from '../mocks/cotacoes.mock'
import { MOCK_USERS } from '../mocks/users.mock'
import type { SinistralidadeSegurado, PerfilCorretor } from '../types/Sinistralidade'

function delay(ms = 200) {
  return new Promise<void>(r => setTimeout(r, ms))
}

function isoSubtractMonths(iso: string, months: number): string {
  const d = new Date(iso)
  d.setMonth(d.getMonth() - months)
  return d.toISOString()
}

export async function calcularSinistralidadeSegurado(
  seguradoId: string,
  janela: SinistralidadeSegurado['janela'] = '24m',
): Promise<SinistralidadeSegurado> {
  await delay(150)

  const meses = janela === '12m' ? 12 : janela === '24m' ? 24 : janela === '36m' ? 36 : 9999
  const corte = janela === 'total' ? '2000-01-01T00:00:00Z' : isoSubtractMonths(new Date().toISOString(), meses)

  const aplsSegurado = MOCK_APOLICES.filter(a => a.seguradoId === seguradoId)
  const aplIds = new Set(aplsSegurado.map(a => a.id))

  const premioTotal = aplsSegurado.reduce((s, a) => s + a.premioTotal, 0)

  const sinistrosSegurado = MOCK_SINISTROS.filter(
    si => aplIds.has(si.apoliceId) && si.dataAviso >= corte,
  )

  const indenizacoesPagas = sinistrosSegurado.reduce((s, si) => s + si.valorPago, 0)
  const reservasAtivas    = sinistrosSegurado
    .filter(si => si.status === 'regulacao')
    .reduce((s, si) => s + si.valorReserva, 0)

  const sinistralidadePct = premioTotal > 0
    ? ((indenizacoesPagas + reservasAtivas) / premioTotal) * 100
    : 0

  return {
    seguradoId,
    janela,
    premioTotal,
    indenizacoesPagas,
    reservasAtivas,
    sinistralidadePct: Math.round(sinistralidadePct * 10) / 10,
    sinistrosContagem: sinistrosSegurado.length,
  }
}

export async function calcularPerfilCorretor(corretorId: string): Promise<PerfilCorretor> {
  await delay(150)

  const user = MOCK_USERS.find(u => u.id === corretorId)

  const corte12m = isoSubtractMonths(new Date().toISOString(), 12)

  const apls = MOCK_APOLICES.filter(a => a.corretorId === corretorId)
  const aplsAtivas = apls.filter(a => a.status === 'ativa')

  const producao12m = apls
    .filter(a => a.criadoEm >= corte12m)
    .reduce((s, a) => s + a.premioTotal, 0)

  const cots = MOCK_COTACOES.filter(c => c.corretorId === corretorId)
  const cotsDecididas = cots.filter(c => c.status === 'aprovada' || c.status === 'recusada' || c.status === 'emitida')
  const cotsAprovadas = cots.filter(c => c.status === 'aprovada' || c.status === 'emitida')
  const taxaAprovacao = cotsDecididas.length > 0
    ? Math.round((cotsAprovadas.length / cotsDecididas.length) * 100)
    : 100

  const aplIds = new Set(apls.map(a => a.id))
  const sinistros = MOCK_SINISTROS.filter(s => aplIds.has(s.apoliceId))
  const premioCart = apls.reduce((s, a) => s + a.premioTotal, 0) || 1
  const indenizCart = sinistros.reduce((s, si) => s + si.valorPago + (si.status === 'regulacao' ? si.valorReserva : 0), 0)
  const sinistralidadeCarteira = Math.round((indenizCart / premioCart) * 100 * 10) / 10

  // Ranking simples: compara producao12m com todos os corretores
  const todos = MOCK_USERS.filter(u => u.role === 'corretor')
  const ranking = todos
    .map(u => ({
      id: u.id,
      prod: MOCK_APOLICES.filter(a => a.corretorId === u.id && a.criadoEm >= corte12m).reduce((s, a) => s + a.premioTotal, 0),
    }))
    .sort((a, b) => b.prod - a.prod)

  const pos = ranking.findIndex(r => r.id === corretorId) + 1

  return {
    corretorId,
    corretorNome: user?.name ?? 'Desconhecido',
    producao12m,
    apolicesAtivas: aplsAtivas.length,
    taxaAprovacao,
    sinistralidadeCarteira,
    rankingPosicao: pos,
    rankingTotal: todos.length,
  }
}
