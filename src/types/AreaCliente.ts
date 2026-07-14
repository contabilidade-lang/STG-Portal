// ─── Types da Fase 8 — Área do Cliente (links públicos) ──────────────────────

import type { EntidadeTipo } from './Sla'

export interface LinkPublico {
  id: string
  token: string              // 12 chars alfanumérico
  tipo: 'proposta' | 'documento_solicitado'
  entidadeTipo: EntidadeTipo
  entidadeId: string
  criadoPor: string          // userId
  criadoPorNome: string
  criadoEm: string           // ISO
  expiraEm: string           // ISO
  acessadoEm?: string
  acessos: number
  ativo: boolean
}

export interface AcaoClienteLink {
  token: string
  acao: 'aceitar' | 'recusar' | 'anexar_documento'
  observacao?: string
  registradaEm: string
}
