// ─── Tipos de Notificação ────────────────────────────────────────────────────

export type NotificationType =
  | 'cotacao_aprovada'
  | 'cotacao_recusada'
  | 'cotacao_pendente_info'
  | 'sinistro_movimentacao'
  | 'sinistro_aprovado'
  | 'sinistro_pago'
  | 'sinistro_negado'
  | 'documento_solicitado'
  | 'parcela_vencendo'
  | 'parcela_vencida'
  | 'renovacao_proxima'
  | 'endosso_aprovado'
  | 'apolice_emitida'
  | 'apolice_cancelada'
  | 'sistema'

export type NotificationTone = 'info' | 'success' | 'warning' | 'danger'

export interface AppNotification {
  id: string
  tipo: NotificationType
  titulo: string
  descricao: string
  rotaDestino: string
  criadaEm: string    // ISO 8601
  lida: boolean
  destinatarioUserId: string
  icone?: string
  tone?: NotificationTone
}

// ─── Mapa de configuração por tipo ───────────────────────────────────────────

export const NOTIFICATION_CONFIG: Record<NotificationType, {
  icone: string
  tone: NotificationTone
  label: string
}> = {
  cotacao_aprovada:       { icone: 'check-circle', tone: 'success', label: 'Cotação aprovada' },
  cotacao_recusada:       { icone: 'x-circle',     tone: 'danger',  label: 'Cotação recusada' },
  cotacao_pendente_info:  { icone: 'alert-circle',  tone: 'warning', label: 'Complemento solicitado' },
  sinistro_movimentacao:  { icone: 'activity',      tone: 'info',    label: 'Movimentação de sinistro' },
  sinistro_aprovado:      { icone: 'check-circle',  tone: 'success', label: 'Sinistro aprovado' },
  sinistro_pago:          { icone: 'dollar-sign',   tone: 'success', label: 'Sinistro pago' },
  sinistro_negado:        { icone: 'x-circle',      tone: 'danger',  label: 'Sinistro negado' },
  documento_solicitado:   { icone: 'file-text',     tone: 'warning', label: 'Documento solicitado' },
  parcela_vencendo:       { icone: 'clock',          tone: 'warning', label: 'Parcela vencendo' },
  parcela_vencida:        { icone: 'alert-triangle', tone: 'danger',  label: 'Parcela vencida' },
  renovacao_proxima:      { icone: 'refresh-cw',    tone: 'info',    label: 'Renovação próxima' },
  endosso_aprovado:       { icone: 'edit',           tone: 'success', label: 'Endosso aprovado' },
  apolice_emitida:        { icone: 'file-check',     tone: 'success', label: 'Apólice emitida' },
  apolice_cancelada:      { icone: 'file-x',         tone: 'danger',  label: 'Apólice cancelada' },
  sistema:                { icone: 'bell',            tone: 'info',    label: 'Sistema' },
}
