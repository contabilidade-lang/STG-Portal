import { MOCK_PARCELAS } from '../mocks'
import { delay } from './_base'
import type { Parcela } from '../types/Parcela'

// ─── Filtros ──────────────────────────────────────────────────────────────────

export interface ParcelasFiltros {
  apoliceId?: string
  status?: Parcela['status']
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const parcelasService = {
  /**
   * Lista parcelas com filtros opcionais.
   * Nunca lança erro nesta fase — sempre resolve.
   */
  async listParcelas(filtros?: ParcelasFiltros): Promise<readonly Parcela[]> {
    await delay()
    let result: readonly Parcela[] = MOCK_PARCELAS

    if (filtros?.apoliceId) {
      result = result.filter(p => p.apoliceId === filtros.apoliceId)
    }
    if (filtros?.status) {
      result = result.filter(p => p.status === filtros.status)
    }

    return result
  },

  /**
   * Retorna parcelas pendentes: status 'aberta' ou 'vencida'.
   */
  async getPendentes(): Promise<readonly Parcela[]> {
    await delay()
    return MOCK_PARCELAS.filter(
      p => p.status === 'aberta' || p.status === 'vencida',
    )
  },

  /**
   * Retorna apenas parcelas vencidas.
   */
  async getVencidas(): Promise<readonly Parcela[]> {
    await delay()
    return MOCK_PARCELAS.filter(p => p.status === 'vencida')
  },

  /**
   * Retorna parcelas de uma apólice específica.
   */
  async getParcelasByApolice(apoliceId: string): Promise<readonly Parcela[]> {
    await delay()
    return MOCK_PARCELAS.filter(p => p.apoliceId === apoliceId)
  },
}
