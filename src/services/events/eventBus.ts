import type { AppEvent, EventType } from '../../types/Event'
import { useEventLogStore } from '../../stores/eventLog.store'

// ─── Tipo do handler ──────────────────────────────────────────────────────────

type EventHandler = (event: AppEvent) => void | Promise<void>

// ─── Classe EventBus ─────────────────────────────────────────────────────────

class EventBus {
  private handlers: Map<EventType, EventHandler[]> = new Map()

  /** Registra um handler para um tipo de evento */
  on(tipo: EventType, handler: EventHandler): void {
    const existing = this.handlers.get(tipo) ?? []
    this.handlers.set(tipo, [...existing, handler])
  }

  /** Remove um handler */
  off(tipo: EventType, handler: EventHandler): void {
    const existing = this.handlers.get(tipo) ?? []
    this.handlers.set(tipo, existing.filter(h => h !== handler))
  }

  /** Registra um handler que responde a TODOS os tipos de evento */
  onAll(handler: EventHandler): void {
    // Usar símbolo especial internamente
    const ALL_KEY = '__ALL__' as unknown as EventType
    const existing = this.handlers.get(ALL_KEY) ?? []
    this.handlers.set(ALL_KEY, [...existing, handler])
  }

  /**
   * Dispara um evento — executa todos os handlers em paralelo.
   * Gera id, timestamp e disparadoPor automaticamente.
   */
  async emit<T extends Record<string, unknown>>(
    tipo: EventType,
    payload: T,
    contextoEntidade: { tipo: AppEvent['contextoEntidade']['tipo']; id: string },
    disparadoPor = 'sistema',
  ): Promise<void> {
    const event: AppEvent<T> = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tipo,
      payload,
      disparadoEm: new Date().toISOString(),
      disparadoPor,
      contextoEntidade,
    }

    if (import.meta.env.DEV) {
      console.log(`[EventBus] 📡 ${tipo}`, { id: event.id, payload, contexto: contextoEntidade })
    }

    // Coleta handlers específicos + handlers globais
    const specific = this.handlers.get(tipo) ?? []
    const ALL_KEY = '__ALL__' as unknown as EventType
    const global = this.handlers.get(ALL_KEY) ?? []
    const allHandlers = [...specific, ...global]

    // Executa em paralelo — falha isolada não derruba os outros
    const results = await Promise.allSettled(allHandlers.map(h => h(event as AppEvent)))

    if (import.meta.env.DEV) {
      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          console.error(`[EventBus] Handler ${i} falhou para ${tipo}:`, r.reason)
        }
      })
    }

    // Registra no log de eventos (só em memória, sem persist)
    const executados = results.filter(r => r.status === 'fulfilled').length
    event.handlersExecutados = executados
    useEventLogStore.getState().addEntry(event as AppEvent, executados)
  }
}

// ─── Singleton ────────────────────────────────────────────────────────────────

export const eventBus = new EventBus()

// ─── Registro central de handlers ────────────────────────────────────────────
// Importado e chamado em main.tsx ANTES de renderizar

export async function registerAllEventHandlers(): Promise<void> {
  // Importação dinâmica para evitar circular deps
  const { inAppNotificationHandler } = await import('./handlers/inAppHandler')
  const { emailHandler } = await import('./handlers/emailHandler')
  const { auditHandler } = await import('./handlers/auditHandler')

  // Todos os EventTypes — handlers globais respondem a tudo
  eventBus.onAll(inAppNotificationHandler)
  eventBus.onAll(emailHandler)
  eventBus.onAll(auditHandler)

  if (import.meta.env.DEV) {
    console.log('[EventBus] ✅ Handlers registrados: inApp, email, audit')
  }
}
