/**
 * Scheduler de eventos temporais — executa 1x por sessão.
 * Varre os mocks e emite eventos como se fossem disparados naquele momento.
 * Guard: sessionStorage.getItem('scheduler.executed') impede duplicatas.
 */
import { eventBus } from './eventBus'
import { MOCK_APOLICES } from '../../mocks'
import { MOCK_PARCELAS } from '../../mocks'

const SESSION_KEY = 'scheduler.executed'

function diasAte(dataFim: string): number {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  const fim = new Date(dataFim + 'T00:00:00')
  return Math.round((fim.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
}

export async function runScheduler(): Promise<void> {
  // Guard: só uma vez por sessão
  if (sessionStorage.getItem(SESSION_KEY)) {
    if (import.meta.env.DEV) {
      console.log('[Scheduler] Já executado nesta sessão. Pulando.')
    }
    return
  }

  if (import.meta.env.DEV) {
    console.log('[Scheduler] 🕐 Iniciando varredura temporal...')
  }

  const promises: Promise<void>[] = []

  // ── Apólices próximas do vencimento ──────────────────────────────────────────
  for (const apolice of MOCK_APOLICES) {
    if (apolice.status !== 'ativa') continue

    const dias = diasAte(apolice.vigenciaFim)

    const basePayload = {
      apoliceId: apolice.id,
      apoliceNumero: apolice.numero,
      seguradoNome: apolice.seguradoNome,
      seguradoId: apolice.seguradoId,
      produtoNome: apolice.produtoNome,
      vigenciaFim: apolice.vigenciaFim,
      corretorId: apolice.corretorId,
      corretorNome: apolice.corretorNome,
      premioTotal: apolice.premioTotal,
    }

    const ctx = { tipo: 'apolice' as const, id: apolice.id }

    if (dias <= 15 && dias >= 0) {
      promises.push(eventBus.emit('apolice.vence_em_15d', { ...basePayload, diasRestantes: dias }, ctx, 'scheduler'))
    } else if (dias <= 30 && dias > 15) {
      promises.push(eventBus.emit('apolice.vence_em_30d', { ...basePayload, diasRestantes: dias }, ctx, 'scheduler'))
    } else if (dias <= 60 && dias > 30) {
      promises.push(eventBus.emit('apolice.vence_em_60d', { ...basePayload, diasRestantes: dias }, ctx, 'scheduler'))
    }
  }

  // ── Parcelas vencendo em 5 dias ou vencidas ────────────────────────────────
  const processedApolices = new Set<string>() // evitar spam por apolice

  for (const parcela of MOCK_PARCELAS) {
    if (parcela.status === 'paga') continue
    if (processedApolices.has(`${parcela.apoliceId}-${parcela.status}`)) continue

    const apolice = MOCK_APOLICES.find(a => a.id === parcela.apoliceId)
    if (!apolice || apolice.status !== 'ativa') continue

    const dias = diasAte(parcela.vencimento)
    const ctx = { tipo: 'parcela' as const, id: parcela.id }

    const basePayload = {
      parcelaId: parcela.id,
      apoliceId: parcela.apoliceId,
      apoliceNumero: apolice.numero,
      seguradoNome: apolice.seguradoNome,
      seguradoId: apolice.seguradoId,
      numeroParcela: parcela.numero,
      valor: parcela.valor,
      vencimento: parcela.vencimento,
      corretorId: apolice.corretorId,
    }

    if (parcela.status === 'vencida' && dias < 0) {
      promises.push(eventBus.emit(
        'parcela.vencida',
        { ...basePayload, diasAtraso: Math.abs(dias) },
        ctx,
        'scheduler',
      ))
      processedApolices.add(`${parcela.apoliceId}-vencida`)
    } else if (parcela.status === 'aberta' && dias >= 0 && dias <= 5) {
      promises.push(eventBus.emit(
        'parcela.vence_em_5d',
        { ...basePayload, diasRestantes: dias },
        ctx,
        'scheduler',
      ))
      processedApolices.add(`${parcela.apoliceId}-vence_em_5d`)
    }
  }

  // Executa tudo em paralelo — mas aguarda 500ms para garantir que os handlers estão registrados
  await new Promise(r => setTimeout(r, 500))
  await Promise.allSettled(promises)

  // Marca como executado
  sessionStorage.setItem(SESSION_KEY, new Date().toISOString())

  if (import.meta.env.DEV) {
    console.log(`[Scheduler] ✅ Concluído — ${promises.length} eventos temporais emitidos.`)
  }
}
