// ─── Types de Alertas / Anti-Fraude ──────────────────────────────────────────

import type { EntidadeTipo } from './Sla'

export type TipoAlerta =
  | 'multiplos_sinistros_curto_periodo'
  | 'sinistro_alto_valor_relativo'
  | 'documentos_reenviados_repetidamente'
  | 'sinistralidade_alta'
  | 'cnae_alto_risco_novo_segurado'
  | 'padrao_horario_suspeito'
  | 'divergencia_dados'

export type SeveridadeAlerta = 'baixa' | 'media' | 'alta' | 'critica'

export interface Alerta {
  id: string
  tipo: TipoAlerta
  severidade: SeveridadeAlerta
  entidadeTipo: EntidadeTipo
  entidadeId: string
  entidadeLabel: string        // ex: "Segurado: Rodo BR Logística"
  descricao: string
  evidencias: string[]
  detectadoEm: string          // ISO
  status: 'ativo' | 'em_analise' | 'descartado' | 'confirmado'
  responsavelId?: string
  observacoes?: string
}

export const TIPO_ALERTA_LABELS: Record<TipoAlerta, string> = {
  multiplos_sinistros_curto_periodo: 'Múltiplos sinistros em curto período',
  sinistro_alto_valor_relativo:      'Sinistro de alto valor relativo ao prêmio',
  documentos_reenviados_repetidamente: 'Documentos reenviados repetidamente',
  sinistralidade_alta:               'Sinistralidade acima de 100%',
  cnae_alto_risco_novo_segurado:     'CNAE de alto risco em novo segurado',
  padrao_horario_suspeito:           'Padrão de horário suspeito',
  divergencia_dados:                 'Divergência nos dados declarados',
}

export const SEVERIDADE_COLORS: Record<SeveridadeAlerta, string> = {
  baixa:   '#64748b',
  media:   '#f59e0b',
  alta:    '#ef4444',
  critica: '#7c3aed',
}
