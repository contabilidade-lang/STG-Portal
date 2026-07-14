import { MOCK_RENOVACOES } from '../mocks/renovacoes.mock'
import type { Renovacao, EstagioRenovacao } from '../types/Renovacao'
import { eventBus } from './events/eventBus'

// ─── runtime store ───────────────────────────────────────────────────────────
let _runtimeRenovacoes: Renovacao[] = MOCK_RENOVACOES.map(r => ({ ...r }))

// ─── helper ──────────────────────────────────────────────────────────────────
function getAuthUserId(): string {
  try {
    const raw = localStorage.getItem('stg-auth')
    if (raw) {
      const parsed = JSON.parse(raw)
      return parsed?.state?.user?.id ?? 'usr-004'
    }
  } catch {
    /* ignore */
  }
  return 'usr-004'
}

function estagioParaDias(dias: number): EstagioRenovacao {
  if (dias < 0) return 'vencida_sem_renovar'
  if (dias <= 15) return 'urgente'
  if (dias <= 30) return 'em_negociacao'
  if (dias <= 45) return 'pre_cotacao'
  if (dias <= 60) return 'lembrete'
  return 'monitoramento'
}

// ─── rodarMonitor ────────────────────────────────────────────────────────────
export function rodarMonitor(): void {
  const guard = 'stg-renovacoes-monitor-ran'
  if (sessionStorage.getItem(guard)) return
  sessionStorage.setItem(guard, '1')

  const userId = getAuthUserId()

  _runtimeRenovacoes = _runtimeRenovacoes.map(ren => {
    if (ren.estagio === 'renovada' || ren.estagio === 'perdida') return ren

    const estagioNovo = estagioParaDias(ren.diasAteVencimento)
    if (estagioNovo === ren.estagio) return ren

    // Emite evento nos marcos críticos
    if (estagioNovo === 'lembrete') {
      eventBus.emit('apolice.vence_em_60d', {
          renovacaoId: ren.id,
          apoliceId: ren.apoliceOriginalId,
          apoliceNumero: ren.apoliceNumero,
          diasAteVencimento: ren.diasAteVencimento,
        }, { tipo: 'renovacao', id: ren.id }, userId,)
    } else if (estagioNovo === 'em_negociacao') {
      eventBus.emit('apolice.vence_em_30d', {
          renovacaoId: ren.id,
          apoliceId: ren.apoliceOriginalId,
          apoliceNumero: ren.apoliceNumero,
          diasAteVencimento: ren.diasAteVencimento,
        }, { tipo: 'renovacao', id: ren.id }, userId,)
    } else if (estagioNovo === 'urgente') {
      eventBus.emit('apolice.vence_em_15d', {
          renovacaoId: ren.id,
          apoliceId: ren.apoliceOriginalId,
          apoliceNumero: ren.apoliceNumero,
          diasAteVencimento: ren.diasAteVencimento,
        }, { tipo: 'renovacao', id: ren.id }, userId,)
    }

    return { ...ren, estagio: estagioNovo, ultimaAcaoEm: new Date().toISOString() }
  })
}

// ─── listByEstagio ────────────────────────────────────────────────────────────
export function listByEstagio(
  estagio?: EstagioRenovacao,
  corretorId?: string
): Renovacao[] {
  let result = [..._runtimeRenovacoes]
  if (estagio) result = result.filter(r => r.estagio === estagio)
  if (corretorId) result = result.filter(r => r.corretorId === corretorId)
  return result
}

// ─── listAll ──────────────────────────────────────────────────────────────────
export function listAllRenovacoes(corretorId?: string): Renovacao[] {
  if (corretorId) return _runtimeRenovacoes.filter(r => r.corretorId === corretorId)
  return [..._runtimeRenovacoes]
}

// ─── criarPreCotacao ──────────────────────────────────────────────────────────
export async function criarPreCotacao(renovacaoId: string): Promise<Renovacao> {
  await new Promise(r => setTimeout(r, 400))
  const userId = getAuthUserId()
  const idx = _runtimeRenovacoes.findIndex(r => r.id === renovacaoId)
  if (idx === -1) throw new Error('Renovação não encontrada')

  const novaCotacaoId = `cot-ren-${Date.now()}`
  _runtimeRenovacoes[idx] = {
    ..._runtimeRenovacoes[idx],
    estagio: 'em_negociacao',
    novaCotacaoId,
    ultimaAcaoEm: new Date().toISOString(),
  }

  eventBus.emit('renovacao.pre_cotacao_gerada', {
      renovacaoId,
      novaCotacaoId,
      apoliceId: _runtimeRenovacoes[idx].apoliceOriginalId,
    }, { tipo: 'renovacao', id: renovacaoId }, userId,)

  return { ..._runtimeRenovacoes[idx] }
}

// ─── enviarLembrete ───────────────────────────────────────────────────────────
export async function enviarLembrete(renovacaoId: string): Promise<void> {
  await new Promise(r => setTimeout(r, 300))
  const userId = getAuthUserId()
  const ren = _runtimeRenovacoes.find(r => r.id === renovacaoId)
  if (!ren) throw new Error('Renovação não encontrada')

  eventBus.emit('renovacao.lembrete_enviado', {
      renovacaoId,
      apoliceId: ren.apoliceOriginalId,
      seguradoNome: ren.seguradoNome,
    }, { tipo: 'renovacao', id: renovacaoId }, userId,)
}

// ─── registrarPerdida ─────────────────────────────────────────────────────────
export async function registrarPerdida(
  renovacaoId: string,
  motivo: string
): Promise<Renovacao> {
  await new Promise(r => setTimeout(r, 300))
  const userId = getAuthUserId()
  const idx = _runtimeRenovacoes.findIndex(r => r.id === renovacaoId)
  if (idx === -1) throw new Error('Renovação não encontrada')

  _runtimeRenovacoes[idx] = {
    ..._runtimeRenovacoes[idx],
    estagio: 'perdida',
    motivoPerda: motivo,
    ultimaAcaoEm: new Date().toISOString(),
  }

  eventBus.emit('renovacao.perdida', {
      renovacaoId,
      motivo,
      apoliceId: _runtimeRenovacoes[idx].apoliceOriginalId,
    }, { tipo: 'renovacao', id: renovacaoId }, userId,)

  return { ..._runtimeRenovacoes[idx] }
}
