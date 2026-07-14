import type { Apolice, Cobertura, EventoTimeline } from '../types/Apolice'
import type { Parcela } from '../types/Parcela'
import type { Endosso } from '../types/Endosso'
import type { Sinistro } from '../types/Sinistro'
import {
  MOCK_APOLICES,
  MOCK_COBERTURAS,
  MOCK_EVENTOS_TIMELINE,
  MOCK_PARCELAS,
  MOCK_ENDOSSOS,
  MOCK_SINISTROS,
} from '../mocks'
import { delay, NotFoundError } from './_base'
import { eventBus } from './events/eventBus'

export interface ApolicesFiltros {
  status?: Apolice['status']
  corretorId?: string
  corretoraId?: string
  seguradoId?: string
  produtoId?: string
  search?: string
}

function getAuthUserId(): string {
  try {
    const stored = localStorage.getItem('stg-auth')
    if (stored) return JSON.parse(stored)?.state?.user?.id ?? 'sistema'
  } catch { /* */ }
  return 'sistema'
}

export const apolicesService = {
  async listApolices(filtros?: ApolicesFiltros): Promise<Apolice[]> {
    await delay()
    let result = [...MOCK_APOLICES]

    if (filtros?.status)      result = result.filter(a => a.status === filtros.status)
    if (filtros?.corretorId)  result = result.filter(a => a.corretorId === filtros.corretorId)
    if (filtros?.corretoraId) result = result.filter(a => a.corretoraId === filtros.corretoraId)
    if (filtros?.seguradoId)  result = result.filter(a => a.seguradoId === filtros.seguradoId)
    if (filtros?.produtoId)   result = result.filter(a => a.produtoId === filtros.produtoId)
    if (filtros?.search) {
      const q = filtros.search.toLowerCase()
      result = result.filter(a =>
        a.numero.toLowerCase().includes(q) ||
        a.seguradoNome.toLowerCase().includes(q) ||
        a.produtoNome.toLowerCase().includes(q),
      )
    }

    return result
  },

  async getApolice(id: string): Promise<Apolice> {
    await delay()
    const found = MOCK_APOLICES.find(a => a.id === id)
    if (!found) throw new NotFoundError('Apólice', id)
    return found
  },

  async getCoberturasByApolice(apoliceId: string): Promise<Cobertura[]> {
    await delay()
    return MOCK_COBERTURAS.filter(c => c.apoliceId === apoliceId)
  },

  async getParcelasByApolice(apoliceId: string): Promise<Parcela[]> {
    await delay()
    return MOCK_PARCELAS.filter(p => p.apoliceId === apoliceId)
      .sort((a, b) => a.numero - b.numero)
  },

  async getEndossosByApolice(apoliceId: string): Promise<Endosso[]> {
    await delay()
    return MOCK_ENDOSSOS.filter(e => e.apoliceId === apoliceId)
      .sort((a, b) => b.dataSolicitacao.localeCompare(a.dataSolicitacao))
  },

  async getSinistrosByApolice(apoliceId: string): Promise<Sinistro[]> {
    await delay()
    return MOCK_SINISTROS.filter(s => s.apoliceId === apoliceId)
      .sort((a, b) => b.dataAviso.localeCompare(a.dataAviso))
  },

  async getTimelineByApolice(apoliceId: string): Promise<EventoTimeline[]> {
    await delay()
    return MOCK_EVENTOS_TIMELINE.filter(e => e.apoliceId === apoliceId)
      .sort((a, b) => b.data.localeCompare(a.data))
  },

  /** Emitir apólice — muda status de 'cotacao aprovada' para 'ativa' */
  async emitirApolice(apoliceId: string): Promise<Apolice> {
    await delay(600)
    const apolice = MOCK_APOLICES.find(a => a.id === apoliceId)
    if (!apolice) throw new NotFoundError('Apólice', apoliceId)

    const mi = (MOCK_APOLICES as Apolice[]).findIndex(a => a.id === apoliceId)
    ;(MOCK_APOLICES as Apolice[])[mi] = { ...apolice, status: 'ativa' }
    const updated = (MOCK_APOLICES as Apolice[])[mi]

    const userId = getAuthUserId()
    void eventBus.emit(
      'apolice.emitida',
      {
        apoliceId: apolice.id,
        apoliceNumero: apolice.numero,
        seguradoNome: apolice.seguradoNome,
        seguradoId: apolice.seguradoId,
        produtoNome: apolice.produtoNome,
        premioTotal: apolice.premioTotal,
        vigenciaInicio: apolice.vigenciaInicio,
        vigenciaFim: apolice.vigenciaFim,
        corretorId: apolice.corretorId,
        corretorNome: apolice.corretorNome,
      },
      { tipo: 'apolice', id: apoliceId },
      userId,
    )

    return updated
  },

  /** Cancelar apólice */
  async cancelarApolice(apoliceId: string, motivo: string): Promise<Apolice> {
    await delay(500)
    const apolice = MOCK_APOLICES.find(a => a.id === apoliceId)
    if (!apolice) throw new NotFoundError('Apólice', apoliceId)

    const mi = (MOCK_APOLICES as Apolice[]).findIndex(a => a.id === apoliceId)
    ;(MOCK_APOLICES as Apolice[])[mi] = { ...apolice, status: 'cancelada' }
    const updated = (MOCK_APOLICES as Apolice[])[mi]

    const userId = getAuthUserId()
    void eventBus.emit(
      'apolice.cancelada',
      {
        apoliceId: apolice.id,
        apoliceNumero: apolice.numero,
        seguradoNome: apolice.seguradoNome,
        produtoNome: apolice.produtoNome,
        motivo,
        corretorId: apolice.corretorId,
        corretorNome: apolice.corretorNome,
      },
      { tipo: 'apolice', id: apoliceId },
      userId,
    )

    return updated
  },
}
