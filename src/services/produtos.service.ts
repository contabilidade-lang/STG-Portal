import type { Produto, CoberturaTipo, RamoProduto } from '../types/Produto'
import { MOCK_PRODUTOS } from '../mocks'
import { delay, NotFoundError } from './_base'

export interface CreateProdutoDto {
  codigo: string
  nome: string
  ramo: RamoProduto
  descricao?: string
  coberturasTipos: CoberturaTipo[]
}

// ─── Runtime store ────────────────────────────────────────────────────────────
const _runtimeProdutos: Produto[] = []

function getAll(): Produto[] {
  return [...MOCK_PRODUTOS, ..._runtimeProdutos]
}

function patchProduto(id: string, p: Partial<Omit<Produto, 'id'>>): Produto {
  const ri = _runtimeProdutos.findIndex(x => x.id === id)
  if (ri >= 0) { _runtimeProdutos[ri] = { ..._runtimeProdutos[ri], ...p }; return _runtimeProdutos[ri] }
  const mi = (MOCK_PRODUTOS as Produto[]).findIndex(x => x.id === id)
  if (mi < 0) throw new NotFoundError('Produto', id)
  ;(MOCK_PRODUTOS as Produto[])[mi] = { ...(MOCK_PRODUTOS as Produto[])[mi], ...p }
  return (MOCK_PRODUTOS as Produto[])[mi]
}

export const produtosService = {
  async listProdutos(apenasAtivos = true): Promise<Produto[]> {
    await delay()
    return apenasAtivos ? getAll().filter(p => p.ativo) : getAll()
  },

  async getProduto(id: string): Promise<Produto> {
    await delay()
    const found = getAll().find(p => p.id === id)
    if (!found) throw new NotFoundError('Produto', id)
    return found
  },

  async create(dto: CreateProdutoDto): Promise<Produto> {
    await delay(400)
    const novo: Produto = {
      id: `prd-new-${Date.now()}`,
      codigo: dto.codigo,
      nome: dto.nome,
      ramo: dto.ramo,
      descricao: dto.descricao,
      coberturasTipos: dto.coberturasTipos,
      ativo: true,
    }
    _runtimeProdutos.push(novo)
    return novo
  },

  async update(id: string, dados: Partial<Omit<Produto, 'id'>>): Promise<Produto> {
    await delay(300)
    return patchProduto(id, dados)
  },

  async addCobertura(produtoId: string, tipo: CoberturaTipo): Promise<Produto> {
    await delay(200)
    const p = getAll().find(x => x.id === produtoId)
    if (!p) throw new NotFoundError('Produto', produtoId)
    if (p.coberturasTipos.includes(tipo)) return p
    return patchProduto(produtoId, { coberturasTipos: [...p.coberturasTipos, tipo] })
  },

  async removeCobertura(produtoId: string, tipo: CoberturaTipo): Promise<Produto> {
    await delay(200)
    const p = getAll().find(x => x.id === produtoId)
    if (!p) throw new NotFoundError('Produto', produtoId)
    return patchProduto(produtoId, { coberturasTipos: p.coberturasTipos.filter(t => t !== tipo) })
  },
}
