import type { AppEvent } from '../../../types/Event'
import { getEventDefinition } from '../eventCatalog'
import { resolveRecipients } from '../recipientResolver'
import { getEmailTemplate } from '../templates/emails'
import { useOutboxStore } from '../../../stores/outbox.store'
import { usePreferencesStore } from '../../../stores/preferences.store'

export async function emailHandler(event: AppEvent): Promise<void> {
  const def = getEventDefinition(event.tipo)
  if (!def || !def.templateEmail) return

  const template = getEmailTemplate(def.templateEmail)
  if (!template) return

  // Filtra destinatários com canal e-mail
  const allRecipients = resolveRecipients(event, def)
  const emailRecipients = allRecipients.filter(r => r.canais.includes('email'))

  if (emailRecipients.length === 0) return

  const payload = event.payload as Record<string, unknown>
  const { addEmail } = useOutboxStore.getState()
  const { isEnabled } = usePreferencesStore.getState()

  for (const recipient of emailRecipients) {
    // Verifica preferência (só para usuários com ID; segurados mock sempre recebem)
    if (recipient.userId && !isEnabled(recipient.userId, event.tipo, 'email')) continue

    try {
      const assunto = template.assunto(payload)
      const htmlRenderizado = template.render(payload, {
        nome: recipient.nome,
        role: recipient.role,
        emailDestino: recipient.emailDestino,
      })

      addEmail({
        para: recipient.emailDestino,
        paraNome: recipient.nome,
        assunto,
        templateNome: def.templateEmail!,
        htmlRenderizado,
        eventId: event.id,
        eventTipo: event.tipo,
        status: 'enviado',
      })
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error(`[emailHandler] Erro ao renderizar template ${def.templateEmail}:`, err)
      }
      // Registra com falha simulada
      addEmail({
        para: recipient.emailDestino,
        paraNome: recipient.nome,
        assunto: `[ERRO] ${def.templateEmail}`,
        templateNome: def.templateEmail!,
        htmlRenderizado: `<p>Erro ao renderizar template: ${String(err)}</p>`,
        eventId: event.id,
        eventTipo: event.tipo,
        status: 'falha_simulada',
      })
    }
  }
}
