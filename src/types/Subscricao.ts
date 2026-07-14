// ─── Types da Fase 7 — Workbench de Subscrição ────────────────────────────────

export interface ScoreRisco {
  cotacaoId: string
  scoreTotal: number          // 0–100 (quanto maior, mais arriscado)
  categoria: 'Baixo' | 'Médio-Baixo' | 'Médio-Alto' | 'Alto' | 'Crítico'
  fatores: Array<{
    nome: string
    peso: number              // 0–1
    valor: number             // 0–100
    justificativa: string
  }>
  calculadoEm: string         // ISO
}

export interface RegraAplicada {
  regraId: string
  regraNome: string
  passou: boolean
  severidade: 'info' | 'warning' | 'blocker'
  mensagem: string
}

export type DecisaoSubscricao =
  | { tipo: 'aceitar' }
  | { tipo: 'aceitar_com_agravo'; percentualAgravo: number; justificativa: string }
  | { tipo: 'ajustar_franquia'; novaFranquia: number; justificativa: string }
  | { tipo: 'solicitar_complemento'; documentos: string[]; observacao: string }
  | { tipo: 'encaminhar_supervisor'; motivo: string; supervisorId: string }
  | { tipo: 'recusar'; motivo: string; motivoInterno?: string }

export interface RegistroDecisao {
  id: string
  cotacaoId: string
  tipo: 'subscricao' | 'regulacao'
  entidadeId: string         // cotacaoId ou sinistroId
  decisao: DecisaoSubscricao | DecisaoRegulacao
  decididoPor: string        // userId
  decididoPorNome: string
  decididoEm: string         // ISO
  scoreNoMomento?: number
  regrasNoMomento?: RegraAplicada[]
  valorEnvolvido?: number
}

export type DecisaoRegulacao =
  | { tipo: 'aprovar'; valorIndenizacao: number; observacao?: string }
  | { tipo: 'encaminhar'; motivo: string; supervisorId: string }
  | { tipo: 'negar'; motivo: string; motivoInterno?: string }
