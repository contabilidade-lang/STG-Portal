// ─── Types de SLA ─────────────────────────────────────────────────────────────

export type EntidadeTipo = 'cotacao' | 'sinistro' | 'endosso' | 'documento' | 'conversa'

export interface SlaItem {
  id: string
  tipo: 'cotacao_subscricao' | 'sinistro_regulacao' | 'documento_solicitado' | 'endosso_aprovacao' | 'conversa_resposta'
  entidadeTipo: EntidadeTipo
  entidadeId: string
  titulo: string
  descricao: string
  responsavelAtual: 'corretor' | 'backoffice' | 'segurado'
  responsavelUserId?: string
  corretorId?: string          // para filtrar por corretor logado
  paradoDesde: string          // ISO
  slaEmHoras: number
  horasCorridas: number
  pctUsado: number             // 0-100+ (pode ultrapassar 100%)
  status: 'ok' | 'aproximando' | 'estourado'
  rotaDestino: string
}
