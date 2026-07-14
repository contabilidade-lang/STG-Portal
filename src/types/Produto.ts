// ─── Produto & Coberturas ────────────────────────────────────────────────────

export type RamoProduto =
  | 'RC Ambiental'
  | 'Transportes'
  | 'Vida'
  | 'AP'
  | 'D&O'
  | 'Riscos Operacionais'

export type CoberturaTipo =
  | 'Danos Materiais'
  | 'Danos Corporais'
  | 'Danos Morais'
  | 'Lucros Cessantes'
  | 'RC Cruzada'
  | 'Roubo'
  | 'Avaria'
  | 'Desaparecimento'
  | 'Transbordo'
  | 'Acidente Pessoal'
  | 'Morte Acidental'
  | 'Invalidez Permanente'
  | 'Despesas Médicas'
  | 'Poluição Gradual'
  | 'Remediação'

export interface Produto {
  readonly id: string
  readonly codigo: string
  readonly nome: string
  readonly ramo: RamoProduto
  readonly coberturasTipos: readonly CoberturaTipo[]
  readonly ativo: boolean
  readonly descricao?: string
}
