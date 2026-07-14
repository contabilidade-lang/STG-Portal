import type { Sinistro, DocumentoSinistro, EventoRegulacao } from '../types/Sinistro'
import {
  MOCK_SINISTROS,
  MOCK_DOCUMENTOS_SINISTRO,
  MOCK_EVENTOS_REGULACAO,
} from '../mocks'
import { MOCK_APOLICES } from '../mocks'
import { delay, NotFoundError } from './_base'
import { eventBus } from './events/eventBus'

export interface SinistrosFiltros {
  status?: Sinistro['status']
  apoliceId?: string
  corretorId?: string
  search?: string
}

// ─── Runtime mutations em memória ─────────────────────────────────────────────

function patchSinistro(id: string, patch: Partial<Omit<Sinistro, 'id'>>): Sinistro {
  const mi = (MOCK_SINISTROS as Sinistro[]).findIndex(s => s.id === id)
  if (mi < 0) throw new NotFoundError('Sinistro', id)
  ;(MOCK_SINISTROS as Sinistro[])[mi] = { ...(MOCK_SINISTROS as Sinistro[])[mi], ...patch }
  return (MOCK_SINISTROS as Sinistro[])[mi]
}

function getAuthUserId(): string {
  try {
    const stored = localStorage.getItem('stg-auth')
    if (stored) return JSON.parse(stored)?.state?.user?.id ?? 'sistema'
  } catch { /* */ }
  return 'sistema'
}

export const sinistrosService = {
  async listSinistros(filtros?: SinistrosFiltros): Promise<Sinistro[]> {
    await delay()
    let result = [...MOCK_SINISTROS]

    if (filtros?.status)    result = result.filter(s => s.status === filtros.status)
    if (filtros?.apoliceId) result = result.filter(s => s.apoliceId === filtros.apoliceId)
    if (filtros?.search) {
      const q = filtros.search.toLowerCase()
      result = result.filter(s =>
        s.numero.toLowerCase().includes(q) ||
        s.seguradoNome.toLowerCase().includes(q) ||
        s.tipoOcorrencia.toLowerCase().includes(q),
      )
    }

    return result.sort((a, b) => b.dataAviso.localeCompare(a.dataAviso))
  },

  async getSinistro(id: string): Promise<Sinistro> {
    await delay()
    const found = MOCK_SINISTROS.find(s => s.id === id)
    if (!found) throw new NotFoundError('Sinistro', id)
    return found
  },

  async getDocumentosBySinistro(sinistroId: string): Promise<DocumentoSinistro[]> {
    await delay()
    return MOCK_DOCUMENTOS_SINISTRO.filter(d => d.sinistroId === sinistroId)
  },

  async getEventosBySinistro(sinistroId: string): Promise<EventoRegulacao[]> {
    await delay()
    return MOCK_EVENTOS_REGULACAO.filter(e => e.sinistroId === sinistroId)
      .sort((a, b) => b.data.localeCompare(a.data))
  },

  /** Aprovar sinistro → status 'aprovado' */
  async aprovarSinistro(id: string, valorAprovado?: number): Promise<Sinistro> {
    await delay(500)
    const sinistro = MOCK_SINISTROS.find(s => s.id === id)
    if (!sinistro) throw new NotFoundError('Sinistro', id)

    const updated = patchSinistro(id, { status: 'aprovado' })
    const apolice = MOCK_APOLICES.find(a => a.id === sinistro.apoliceId)
    const userId = getAuthUserId()

    void eventBus.emit(
      'sinistro.aprovado',
      {
        sinistroId: id,
        sinistroNumero: sinistro.numero,
        apoliceNumero: apolice?.numero ?? sinistro.apoliceId,
        seguradoNome: sinistro.seguradoNome,
        seguradoId: apolice?.seguradoId ?? '',
        valorAprovado: valorAprovado ?? sinistro.valorEstimado ?? 0,
        corretorId: apolice?.corretorId ?? '',
      },
      { tipo: 'sinistro', id },
      userId,
    )

    return updated
  },

  /** Autorizar pagamento → status 'pago' */
  async pagarSinistro(id: string, valorFinal: number): Promise<Sinistro> {
    await delay(600)
    if (valorFinal <= 0) throw new Error('Valor de pagamento deve ser maior que zero.')
    const sinistro = MOCK_SINISTROS.find(s => s.id === id)
    if (!sinistro) throw new NotFoundError('Sinistro', id)

    const updated = patchSinistro(id, { status: 'pago', valorPago: valorFinal })
    const apolice = MOCK_APOLICES.find(a => a.id === sinistro.apoliceId)
    const userId = getAuthUserId()

    void eventBus.emit(
      'sinistro.pago',
      {
        sinistroId: id,
        sinistroNumero: sinistro.numero,
        apoliceNumero: apolice?.numero ?? sinistro.apoliceId,
        seguradoNome: sinistro.seguradoNome,
        seguradoId: apolice?.seguradoId ?? '',
        valorPago: valorFinal,
        dataPagamento: new Date().toISOString().split('T')[0],
        corretorId: apolice?.corretorId ?? '',
      },
      { tipo: 'sinistro', id },
      userId,
    )

    return updated
  },

  /** Negar sinistro → status 'negado' */
  async negarSinistro(id: string, motivo: string): Promise<Sinistro> {
    await delay(400)
    if (!motivo.trim()) throw new Error('Motivo de negação é obrigatório.')
    const sinistro = MOCK_SINISTROS.find(s => s.id === id)
    if (!sinistro) throw new NotFoundError('Sinistro', id)

    const updated = patchSinistro(id, { status: 'negado', observacoes: motivo })
    const apolice = MOCK_APOLICES.find(a => a.id === sinistro.apoliceId)
    const userId = getAuthUserId()

    void eventBus.emit(
      'sinistro.negado',
      {
        sinistroId: id,
        sinistroNumero: sinistro.numero,
        apoliceNumero: apolice?.numero ?? sinistro.apoliceId,
        seguradoNome: sinistro.seguradoNome,
        seguradoId: apolice?.seguradoId ?? '',
        motivo,
        corretorId: apolice?.corretorId ?? '',
      },
      { tipo: 'sinistro', id },
      userId,
    )

    return updated
  },

  /** Registrar novo sinistro */
  async abrirSinistro(dados: {
    apoliceId: string
    tipoOcorrencia: string
    dataOcorrencia: string
    valorEstimado?: number
    descricao?: string
  }): Promise<Sinistro> {
    await delay(500)
    const apolice = MOCK_APOLICES.find(a => a.id === dados.apoliceId)
    if (!apolice) throw new NotFoundError('Apólice', dados.apoliceId)

    const userId = getAuthUserId()
    const numero = `SIN-${new Date().getFullYear()}-${String(MOCK_SINISTROS.length + 1).padStart(3, '0')}`

    const novo: Sinistro = {
      id: `sin-new-${Date.now()}`,
      numero,
      apoliceId: dados.apoliceId,
      seguradoNome: apolice.seguradoNome,
      produtoNome: apolice.produtoNome,
      tipoOcorrencia: dados.tipoOcorrencia,
      dataAviso: new Date().toISOString().split('T')[0],
      dataOcorrencia: dados.dataOcorrencia,
      status: 'aviso',
      valorEstimado: dados.valorEstimado,
      observacoes: dados.descricao,
    }

    ;(MOCK_SINISTROS as Sinistro[]).push(novo)

    void eventBus.emit(
      'sinistro.aberto',
      {
        sinistroId: novo.id,
        sinistroNumero: novo.numero,
        apoliceId: dados.apoliceId,
        apoliceNumero: apolice.numero,
        seguradoNome: apolice.seguradoNome,
        seguradoId: apolice.seguradoId,
        produto: apolice.produtoNome,
        tipoOcorrencia: dados.tipoOcorrencia,
        dataOcorrencia: dados.dataOcorrencia,
        valorEstimado: dados.valorEstimado,
        corretorId: apolice.corretorId,
        corretorNome: apolice.corretorNome,
        linkSinistro: `/sinistros/${novo.id}`,
      },
      { tipo: 'sinistro', id: novo.id },
      userId,
    )

    return novo
  },
}
