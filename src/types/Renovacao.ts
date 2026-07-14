// ─── Types da Fase 8 — Régua de Renovação ────────────────────────────────────

export type EstagioRenovacao =
  | 'monitoramento'       // 90-61 dias antes
  | 'lembrete'            // 60-46 dias antes
  | 'pre_cotacao'         // 45-31 dias antes
  | 'em_negociacao'       // 30-16 dias antes
  | 'urgente'             // 15-1 dias antes
  | 'vencida_sem_renovar'
  | 'renovada'
  | 'perdida'

export const ESTAGIO_LABELS: Record<EstagioRenovacao, string> = {
  monitoramento:        '90-61 dias',
  lembrete:             '60-46 dias',
  pre_cotacao:          '45-31 dias',
  em_negociacao:        '30-16 dias',
  urgente:              '🚨 URGENTE',
  vencida_sem_renovar:  'Vencidas',
  renovada:             'Renovadas',
  perdida:              'Perdidas',
}

export const ESTAGIO_COLORS: Record<EstagioRenovacao, string> = {
  monitoramento:        '#6b7280',
  lembrete:             '#2563eb',
  pre_cotacao:          '#7c3aed',
  em_negociacao:        '#d97706',
  urgente:              '#dc2626',
  vencida_sem_renovar:  '#374151',
  renovada:             '#16a34a',
  perdida:              '#9ca3af',
}

export interface Renovacao {
  id: string
  apoliceOriginalId: string
  apoliceNumero: string
  seguradoNome: string
  produtoNome: string
  produtoId: string
  corretorId: string
  premioAtual: number
  vencimentoEm: string         // ISO date
  estagio: EstagioRenovacao
  diasAteVencimento: number    // negativo = vencida
  novaCotacaoId?: string
  novaApoliceId?: string
  ultimaAcaoEm: string
  observacoes: string[]
  motivoPerda?: string
}
