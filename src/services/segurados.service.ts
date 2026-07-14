import type { Segurado, EnderecoSegurado, ContatoSegurado, TipoPessoa } from '../types/Segurado'
import type { Apolice } from '../types/Apolice'
import type { Sinistro } from '../types/Sinistro'
import type { Parcela } from '../types/Parcela'
import { MOCK_SEGURADOS, MOCK_APOLICES, MOCK_SINISTROS, MOCK_PARCELAS } from '../mocks'
import { delay, NotFoundError } from './_base'

// ─── Runtime store para segurados criados em sessão ──────────────────────────
// (em produção viria do backend; aqui persiste apenas enquanto a SPA está carregada)
const _runtimeSegurados: Segurado[] = []

// ─── DTO de criação ───────────────────────────────────────────────────────────
export interface CreateSeguradoDto {
  tipo: TipoPessoa
  documento: string
  nome: string
  nomeFantasia?: string
  corretoraId: string
  contatos: ContatoSegurado[]
  endereco: EnderecoSegurado
}

export interface SeguidarosFiltros {
  tipo?: Segurado['tipo']
  corretoraId?: string
  ativo?: boolean
  search?: string
}

export const seguradosService = {
  async listSegurados(filtros?: SeguidarosFiltros): Promise<Segurado[]> {
    await delay()
    let result = [...MOCK_SEGURADOS, ..._runtimeSegurados]

    if (filtros?.tipo)        result = result.filter(s => s.tipo === filtros.tipo)
    if (filtros?.corretoraId) result = result.filter(s => s.corretoraId === filtros.corretoraId)
    if (filtros?.ativo !== undefined) result = result.filter(s => s.ativo === filtros.ativo)
    if (filtros?.search) {
      const q = filtros.search.toLowerCase()
      result = result.filter(s =>
        s.nome.toLowerCase().includes(q) ||
        s.documento.includes(q) ||
        (s.nomeFantasia?.toLowerCase().includes(q) ?? false),
      )
    }

    return result.sort((a, b) => a.nome.localeCompare(b.nome))
  },

  async getSegurado(id: string): Promise<Segurado> {
    await delay()
    const found =
      MOCK_SEGURADOS.find(s => s.id === id) ??
      _runtimeSegurados.find(s => s.id === id)
    if (!found) throw new NotFoundError('Segurado', id)
    return found
  },

  /** Cria um novo segurado em memória (mock — sem persistência real). */
  async create(dto: CreateSeguradoDto): Promise<Segurado> {
    await delay(400)
    const seq = MOCK_SEGURADOS.length + _runtimeSegurados.length + 1
    const newSeg: Segurado = {
      id: `seg-new-${seq}-${Date.now()}`,
      tipo: dto.tipo,
      documento: dto.documento,
      nome: dto.nome,
      nomeFantasia: dto.nomeFantasia,
      corretoraId: dto.corretoraId,
      contatos: dto.contatos,
      endereco: dto.endereco,
      criadoEm: new Date().toISOString().split('T')[0],
      ativo: true,
    }
    _runtimeSegurados.push(newSeg)
    return newSeg
  },

  async getApolicesBySegurado(seguradoId: string): Promise<Apolice[]> {
    await delay()
    return MOCK_APOLICES.filter(a => a.seguradoId === seguradoId)
      .sort((a, b) => b.vigenciaInicio.localeCompare(a.vigenciaInicio))
  },

  async getSinistrosBySegurado(seguradoId: string): Promise<Sinistro[]> {
    await delay()
    const apoliceIds = MOCK_APOLICES
      .filter(a => a.seguradoId === seguradoId)
      .map(a => a.id)
    return MOCK_SINISTROS.filter(s => apoliceIds.includes(s.apoliceId))
      .sort((a, b) => b.dataAviso.localeCompare(a.dataAviso))
  },

  async getParcelasBySegurado(seguradoId: string): Promise<Parcela[]> {
    await delay()
    const apoliceIds = MOCK_APOLICES
      .filter(a => a.seguradoId === seguradoId)
      .map(a => a.id)
    return MOCK_PARCELAS.filter(p => apoliceIds.includes(p.apoliceId))
      .sort((a, b) => a.vencimento.localeCompare(b.vencimento))
  },
}
