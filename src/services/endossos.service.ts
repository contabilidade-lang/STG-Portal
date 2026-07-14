import type { Endosso } from '../types/Endosso'
import { MOCK_ENDOSSOS, MOCK_APOLICES } from '../mocks'
import { delay, NotFoundError } from './_base'
import { eventBus } from './events/eventBus'

const _runtimeEndossos: Endosso[] = []

function getAllEndossos(): Endosso[] {
  return [...MOCK_ENDOSSOS, ..._runtimeEndossos]
}

function patchEndosso(id: string, patch: Partial<Endosso>): Endosso {
  const ri = _runtimeEndossos.findIndex(e => e.id === id)
  if (ri >= 0) {
    _runtimeEndossos[ri] = { ..._runtimeEndossos[ri], ...patch }
    return _runtimeEndossos[ri]
  }
  const mi = (MOCK_ENDOSSOS as Endosso[]).findIndex(e => e.id === id)
  if (mi < 0) throw new NotFoundError('Endosso', id)
  ;(MOCK_ENDOSSOS as Endosso[])[mi] = { ...(MOCK_ENDOSSOS as Endosso[])[mi], ...patch }
  return (MOCK_ENDOSSOS as Endosso[])[mi]
}

function getAuthUserId(): string {
  try {
    const stored = localStorage.getItem('stg-auth')
    if (stored) return JSON.parse(stored)?.state?.user?.id ?? 'sistema'
  } catch { /* */ }
  return 'sistema'
}

export const endossosService = {
  async listEndossos(): Promise<Endosso[]> {
    await delay()
    return getAllEndossos().sort((a, b) => b.dataSolicitacao.localeCompare(a.dataSolicitacao))
  },

  async getEndosso(id: string): Promise<Endosso> {
    await delay()
    const found = getAllEndossos().find(e => e.id === id)
    if (!found) throw new NotFoundError('Endosso', id)
    return found
  },

  /** Solicitar novo endosso */
  async solicitarEndosso(dados: {
    apoliceId: string
    tipo: string
    descricao: string
    valorAlteracao?: number
  }): Promise<Endosso> {
    await delay(400)
    const apolice = MOCK_APOLICES.find(a => a.id === dados.apoliceId)
    if (!apolice) throw new NotFoundError('Apólice', dados.apoliceId)

    const userId = getAuthUserId()
    const seq = getAllEndossos().length + 1
    const numero = `END-${new Date().getFullYear()}-${String(seq).padStart(3, '0')}`

    const novo: Endosso = {
      id: `end-new-${Date.now()}`,
      numero,
      apoliceId: dados.apoliceId,
      apoliceNumero: apolice.numero,
      tipo: dados.tipo,
      descricao: dados.descricao,
      valorAlteracao: dados.valorAlteracao ?? 0,
      dataSolicitacao: new Date().toISOString().split('T')[0],
      status: 'pendente',
    }
    _runtimeEndossos.push(novo)

    void eventBus.emit(
      'endosso.solicitado',
      {
        endossoId: novo.id,
        endossoNumero: novo.numero,
        apoliceId: dados.apoliceId,
        apoliceNumero: apolice.numero,
        seguradoNome: apolice.seguradoNome,
        tipoEndosso: dados.tipo,
        corretorId: apolice.corretorId,
        corretorNome: apolice.corretorNome,
      },
      { tipo: 'endosso', id: novo.id },
      userId,
    )

    return novo
  },

  /** Aprovar endosso */
  async aprovarEndosso(id: string): Promise<Endosso> {
    await delay(400)
    const endosso = getAllEndossos().find(e => e.id === id)
    if (!endosso) throw new NotFoundError('Endosso', id)

    const apolice = MOCK_APOLICES.find(a => a.id === endosso.apoliceId)
    const updated = patchEndosso(id, {
      status: 'emitido',
      dataEmissao: new Date().toISOString().split('T')[0],
    })
    const userId = getAuthUserId()

    void eventBus.emit(
      'endosso.aprovado',
      {
        endossoId: id,
        endossoNumero: endosso.numero,
        apoliceId: endosso.apoliceId,
        apoliceNumero: endosso.apoliceNumero,
        seguradoNome: apolice?.seguradoNome ?? '',
        tipoEndosso: endosso.tipo,
        corretorId: apolice?.corretorId ?? '',
        corretorNome: apolice?.corretorNome ?? '',
        ajustePremio: endosso.valorAlteracao,
      },
      { tipo: 'endosso', id },
      userId,
    )

    return updated
  },

  /** Recusar endosso */
  async recusarEndosso(id: string, motivo: string): Promise<Endosso> {
    await delay(300)
    const endosso = getAllEndossos().find(e => e.id === id)
    if (!endosso) throw new NotFoundError('Endosso', id)

    const apolice = MOCK_APOLICES.find(a => a.id === endosso.apoliceId)
    const updated = patchEndosso(id, { status: 'recusado' })
    const userId = getAuthUserId()

    void eventBus.emit(
      'endosso.recusado',
      {
        endossoId: id,
        endossoNumero: endosso.numero,
        apoliceId: endosso.apoliceId,
        apoliceNumero: endosso.apoliceNumero,
        seguradoNome: apolice?.seguradoNome ?? '',
        tipoEndosso: endosso.tipo,
        motivo,
        corretorId: apolice?.corretorId ?? '',
        corretorNome: apolice?.corretorNome ?? '',
      },
      { tipo: 'endosso', id },
      userId,
    )

    return updated
  },
}
