// ─── Types da Fase 8 — Biblioteca de Materiais ───────────────────────────────

export type CategoriaMaterial =
  | 'pdf_venda'
  | 'condicoes_gerais'
  | 'tabela_comissao'
  | 'treinamento'
  | 'comunicado'
  | 'formulario'

export const CATEGORIA_LABELS: Record<CategoriaMaterial, string> = {
  pdf_venda:       '📄 PDF de Venda',
  condicoes_gerais:'📋 Condições Gerais',
  tabela_comissao: '💰 Tabela de Comissão',
  treinamento:     '🎓 Treinamento',
  comunicado:      '📢 Comunicado',
  formulario:      '📝 Formulário',
}

export interface Material {
  id: string
  categoria: CategoriaMaterial
  titulo: string
  descricao: string
  produtoId?: string
  produtoNome?: string
  arquivoNome: string
  tamanhoKb: number
  publicadoEm: string        // ISO
  publicadoPor: string
  downloadsCount: number
}
