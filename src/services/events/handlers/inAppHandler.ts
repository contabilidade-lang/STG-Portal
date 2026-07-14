import type { AppEvent } from '../../../types/Event'
import { getEventDefinition } from '../eventCatalog'
import { resolveRecipients } from '../recipientResolver'
import { IN_APP_TEMPLATES } from '../templates/inAppTemplates'
import { useNotificationsStore } from '../../../stores/notifications.store'
import { usePreferencesStore } from '../../../stores/preferences.store'
import type { NotificationType } from '../../../types/Notification'
import { NOTIFICATION_CONFIG } from '../../../types/Notification'

// Mapa de EventType → NotificationType (aproximado)
const EVENT_TO_NOTIF_TYPE: Record<string, NotificationType> = {
  'cotacao.criada': 'cotacao_pendente',
  'cotacao.aprovada': 'cotacao_aprovada',
  'cotacao.recusada': 'cotacao_recusada',
  'cotacao.complemento_solicitado': 'cotacao_pendente',
  'apolice.emitida': 'apolice_emitida',
  'apolice.cancelada': 'apolice_cancelada',
  'apolice.vence_em_60d': 'renovacao_proxima',
  'apolice.vence_em_30d': 'renovacao_proxima',
  'apolice.vence_em_15d': 'renovacao_proxima',
  'endosso.solicitado': 'endosso_aprovado',
  'endosso.aprovado': 'endosso_aprovado',
  'endosso.recusado': 'endosso_aprovado',
  'parcela.gerada': 'parcela_vencendo',
  'parcela.vence_em_5d': 'parcela_vencendo',
  'parcela.vencida': 'parcela_vencida',
  'parcela.paga': 'parcela_paga',
  'sinistro.aberto': 'sinistro_aberto',
  'sinistro.documento_solicitado': 'documento_pendente',
  'sinistro.documento_anexado': 'sinistro_movimentado',
  'sinistro.movimentacao': 'sinistro_movimentado',
  'sinistro.aprovado': 'sinistro_aprovado',
  'sinistro.pago': 'sinistro_pago',
  'sinistro.negado': 'sinistro_negado',
  'usuario.criado': 'sistema_manutencao',
  'usuario.desativado': 'sistema_manutencao',
  'permissao.alterada': 'sistema_manutencao',
}

export async function inAppNotificationHandler(event: AppEvent): Promise<void> {
  const def = getEventDefinition(event.tipo)
  if (!def) return

  // Filtra destinatários que têm canal in_app
  const allRecipients = resolveRecipients(event, def)
  const inAppRecipients = allRecipients.filter(r => r.canais.includes('in_app') && r.userId)

  if (inAppRecipients.length === 0) return

  const template = IN_APP_TEMPLATES[event.tipo]
  if (!template) return

  const payload = event.payload as Record<string, unknown>
  const { addNotification } = useNotificationsStore.getState()
  const { isEnabled } = usePreferencesStore.getState()

  for (const recipient of inAppRecipients) {
    if (!recipient.userId) continue

    // Verifica preferência do usuário
    if (!isEnabled(recipient.userId, event.tipo, 'in_app')) continue

    const tipo = EVENT_TO_NOTIF_TYPE[event.tipo] ?? 'sistema_manutencao'
    const config = NOTIFICATION_CONFIG[tipo as NotificationType]

    addNotification({
      tipo: tipo as NotificationType,
      titulo: template.titulo(payload),
      descricao: template.descricao(payload),
      rotaDestino: template.rotaDestino(payload),
      lida: false,
      destinatarioUserId: recipient.userId,
      icone: config?.icone,
      tone: def.toneNotificacao,
    })
  }
}
