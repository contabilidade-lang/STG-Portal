// ─── Types da Fase 7 — Workbench de Regulação de Sinistro ────────────────────

export type EtapaRegulacao =
  | 'aviso_recebido'
  | 'documentacao_solicitada'
  | 'documentacao_completa'
  | 'perito_designado'
  | 'vistoria_realizada'
  | 'parecer_medico'
  | 'orcamento_recebido'
  | 'parecer_final'
  | 'aprovacao_pendente'
  | 'aprovado'
  | 'pagamento_autorizado'
  | 'pago'
  | 'negado'
  | 'reaberto'

export const ETAPA_LABELS: Record<EtapaRegulacao, string> = {
  aviso_recebido:          'Aviso recebido',
  documentacao_solicitada: 'Documentação solicitada',
  documentacao_completa:   'Documentação completa',
  perito_designado:        'Perito designado',
  vistoria_realizada:      'Vistoria realizada',
  parecer_medico:          'Parecer médico',
  orcamento_recebido:      'Orçamento recebido',
  parecer_final:           'Parecer final',
  aprovacao_pendente:      'Aprovação pendente',
  aprovado:                'Aprovado',
  pagamento_autorizado:    'Pagamento autorizado',
  pago:                    'Pago',
  negado:                  'Negado',
  reaberto:                'Reaberto',
}

export const ETAPA_ORDEM: EtapaRegulacao[] = [
  'aviso_recebido',
  'documentacao_solicitada',
  'documentacao_completa',
  'perito_designado',
  'vistoria_realizada',
  'orcamento_recebido',
  'parecer_final',
  'aprovacao_pendente',
  'aprovado',
  'pagamento_autorizado',
  'pago',
]

export interface EventoRegulacaoFase7 {
  id: string
  sinistroId: string
  etapa: EtapaRegulacao
  descricao: string
  observacaoTecnica?: string
  responsavelId: string
  responsavelNome: string
  dataEvento: string           // ISO
  documentosVinculados: string[]
  prestadorId?: string
  prestadorNome?: string
}

export interface Prestador {
  id: string
  tipo: 'perito' | 'oficina' | 'hospital' | 'advogado' | 'assistencia'
  nome: string
  documento: string            // CPF ou CNPJ
  telefone: string
  email: string
  especialidade?: string
  regiao: string
  ativo: boolean
}

export interface CalculoIndenizacao {
  sinistroId: string
  lmi: number
  valorReclamado: number
  franquiaAplicada: number
  coparticipacao: number
  depreciacao: number
  ajustes: Array<{ tipo: string; valor: number; justificativa: string }>
  valorIndenizacaoFinal: number
  calculadoPor: string
  calculadoEm: string          // ISO
}

export interface ParecerTecnico {
  id: string
  sinistroId: string
  conclusao: 'procedente' | 'improcedente' | 'parcial'
  textoRico: string            // texto simples com markdown-like
  recomendacao: string
  autoresIds: string[]
  emitidoEm: string            // ISO
  aprovadoPor?: string
  status: 'rascunho' | 'emitido'
}

export const ALCADA_NIVEIS = [
  { ate: 50_000,   nivel: 'subscritor',  label: 'Subscritor pode aprovar' },
  { ate: 200_000,  nivel: 'supervisor',  label: 'Requer supervisor' },
  { ate: Infinity, nivel: 'diretoria',   label: 'Requer diretoria' },
] as const
