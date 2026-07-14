import { MOCK_MATERIAIS } from '../mocks/materiais.mock'
import type { Material, CategoriaMaterial } from '../types/Material'

// ─── runtime store ────────────────────────────────────────────────────────────
let _runtimeMateriais: Material[] = MOCK_MATERIAIS.map(m => ({ ...m }))

// ─── listByCategoria ──────────────────────────────────────────────────────────
export function listByCategoria(categoria?: CategoriaMaterial): Material[] {
  if (!categoria) return [..._runtimeMateriais]
  return _runtimeMateriais.filter(m => m.categoria === categoria)
}

// ─── listByProduto ────────────────────────────────────────────────────────────
export function listByProduto(produtoId: string): Material[] {
  return _runtimeMateriais.filter(m => m.produtoId === produtoId)
}

// ─── search ───────────────────────────────────────────────────────────────────
export function searchMateriais(query: string, categoria?: CategoriaMaterial): Material[] {
  const q = query.toLowerCase().trim()
  let result = categoria ? listByCategoria(categoria) : [..._runtimeMateriais]
  if (!q) return result
  return result.filter(
    m =>
      m.titulo.toLowerCase().includes(q) ||
      m.descricao.toLowerCase().includes(q) ||
      (m.produtoNome ?? '').toLowerCase().includes(q)
  )
}

// ─── download ─────────────────────────────────────────────────────────────────
export async function download(materialId: string): Promise<string> {
  await new Promise(r => setTimeout(r, 350))

  const idx = _runtimeMateriais.findIndex(m => m.id === materialId)
  if (idx === -1) throw new Error('Material não encontrado')

  // Incrementa contador
  _runtimeMateriais[idx] = {
    ..._runtimeMateriais[idx],
    downloadsCount: _runtimeMateriais[idx].downloadsCount + 1,
  }

  // Gera PDF placeholder usando jsPDF (padrão do projeto — mockPdf.ts)
  // Retorna data URL para o blob
  return await gerarPdfPlaceholder(_runtimeMateriais[idx].titulo)
}

async function gerarPdfPlaceholder(titulo: string): Promise<string> {
  // Gera um data URI simulado (PDF placeholder sem dependência pesada)
  const conteudo = `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj 4 0 obj<</Length 44>>stream\nBT /F1 18 Tf 72 720 Td (${titulo}) Tj ET\nendstream endobj`
  const blob = new Blob([conteudo], { type: 'application/pdf' })
  return URL.createObjectURL(blob)
}

// ─── publicar (admin) ─────────────────────────────────────────────────────────
export async function publicarMaterial(
  dados: Omit<Material, 'id' | 'downloadsCount'>
): Promise<Material> {
  await new Promise(r => setTimeout(r, 300))
  const novo: Material = {
    ...dados,
    id: `mat-${Date.now()}`,
    downloadsCount: 0,
  }
  _runtimeMateriais.unshift(novo)
  return novo
}
