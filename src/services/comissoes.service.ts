import type { Comissao } from '../types/Comissao'
import { MOCK_COMISSOES } from '../mocks'
import { delay } from './_base'

export interface ComissoesFiltros {
  corretorId?: string
  corretoraId?: string
  status?: Comissao['status']
  competencia?: string    // 'YYYY-MM'
  apoliceId?: string
}

export const comissoesService = {
  async listComissoes(filtros?: ComissoesFiltros): Promise<Comissao[]> {
    await delay()
    let result = [...MOCK_COMISSOES]

    if (filtros?.corretorId)  result = result.filter(c => c.corretorId === filtros.corretorId)
    if (filtros?.corretoraId) result = result.filter(c => c.corretoraId === filtros.corretoraId)
    if (filtros?.status)      result = result.filter(c => c.status === filtros.status)
    if (filtros?.competencia) result = result.filter(c => c.competencia === filtros.competencia)
    if (filtros?.apoliceId)   result = result.filter(c => c.apoliceId === filtros.apoliceId)

    return result.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
  },

  async getTotalComissoes(corretorId: string): Promise<number> {
    await delay(100)
    return MOCK_COMISSOES
      .filter(c => c.corretorId === corretorId && c.status === 'paga')
      .reduce((sum, c) => sum + c.valorComissao, 0)
  },
}
