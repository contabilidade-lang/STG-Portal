import type { Cotacao, DadosWizardCotacao } from '../types/Cotacao'
import { MOCK_COTACOES } from '../mocks'
import { delay, NotFoundError } from './_base'
import { eventBus } from './events/eventBus'

export interface CotacoesFiltros {
  status?: Cotacao['status']
  corretorId?: string
  seguradoId?: string
  search?: string
}

// ─── Runtime store (mutations em memória) ────────────────────────────────────
const _runtimeCotacoes: Cotacao[] = []

function getAllCotacoes(): Cotacao[] {
  return [...MOCK_COTACOES, ..._runtimeCotacoes]
}

function patchCotacao(id: string, patch: Partial<Omit<Cotacao, 'id'>>): Cotacao {
  // tenta no runtime primeiro
  const ri = _runtimeCotacoes.findIndex(c => c.id === id)
  if (ri >= 0) {
    _runtimeCotacoes[ri] = { ..._runtimeCotacoes[ri], ...patch }
    return _runtimeCotacoes[ri]
  }
  // patch no mock (mutação em memória — ok para demo)
  const mi = (MOCK_COTACOES as Cotacao[]).findIndex(c => c.id === id)
  if (mi < 0) throw new NotFoundError('Cotação', id)
  ;(MOCK_COTACOES as Cotacao[])[mi] = { ...(MOCK_COTACOES as Cotacao[])[mi], ...patch }
  return (MOCK_COTACOES as Cotacao[])[mi]
}

function getAuthUserId(): string {
  try {
    const stored = localStorage.getItem('stg-auth')
    if (stored) {
      const parsed = JSON.parse(stored)
      return parsed?.state?.user?.id ?? 'sistema'
    }
  } catch { /* */ }
  return 'sistema'
}

export const cotacoesService = {
  async listCotacoes(filtros?: CotacoesFiltros): Promise<Cotacao[]> {
    await delay()
    let result = getAllCotacoes()

    if (filtros?.status)     result = result.filter(c => c.status === filtros.status)
    if (filtros?.corretorId) result = result.filter(c => c.corretorId === filtros.corretorId)
    if (filtros?.seguradoId) result = result.filter(c => c.seguradoId === filtros.seguradoId)
    if (filtros?.search) {
      const q = filtros.search.toLowerCase()
      result = result.filter(c =>
        c.numero.toLowerCase().includes(q) ||
        c.seguradoNome.toLowerCase().includes(q) ||
        c.produtoNome.toLowerCase().includes(q),
      )
    }

    return result.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
  },

  async getCotacao(id: string): Promise<Cotacao> {
    await delay()
    const found = getAllCotacoes().find(c => c.id === id)
    if (!found) throw new NotFoundError('Cotação', id)
    return found
  },

  /** Salva rascunho do wizard */
  async saveDraft(id: string, dados: Partial<DadosWizardCotacao>): Promise<Cotacao> {
    await delay(150)
    return patchCotacao(id, {
      dadosWizard: { ...(getAllCotacoes().find(c => c.id === id)?.dadosWizard ?? {}), ...dados },
      atualizadoEm: new Date().toISOString(),
    })
  },

  /** Criar nova cotação */
  async criarCotacao(dados: Partial<Cotacao>): Promise<Cotacao> {
    await delay(300)
    const seq = getAllCotacoes().length + 1
    const now = new Date().toISOString()
    const nova: Cotacao = {
      id: `cot-new-${Date.now()}`,
      numero: String(20000 + seq).padStart(5, '0'),
      seguradoId: dados.seguradoId ?? '',
      seguradoNome: dados.seguradoNome ?? '',
      produtoId: dados.produtoId ?? '',
      produtoNome: dados.produtoNome ?? '',
      corretorId: dados.corretorId ?? getAuthUserId(),
      corretoraId: dados.corretoraId ?? '',
      status: 'em_subscricao',
      dadosWizard: dados.dadosWizard ?? {},
      criadoEm: now,
      atualizadoEm: now,
    }
    _runtimeCotacoes.push(nova)

    // Evento: cotacao.criada
    void eventBus.emit(
      'cotacao.criada',
      {
        cotacaoId: nova.id,
        cotacaoNumero: nova.numero,
        seguradoNome: nova.seguradoNome,
        produtoNome: nova.produtoNome,
        corretorId: nova.corretorId,
        corretorNome: dados.corretorNome ?? '',
        corretoraId: nova.corretoraId,
      },
      { tipo: 'cotacao', id: nova.id },
      nova.corretorId,
    )

    return nova
  },

  /** Aprovar cotação (com ou sem agravo) */
  async aprovarCotacao(id: string, agravo?: number): Promise<Cotacao> {
    await delay(500)
    const now = new Date().toISOString()
    const cotacao = getAllCotacoes().find(c => c.id === id)
    if (!cotacao) throw new NotFoundError('Cotação', id)
    const premioFinal = agravo && agravo > 0
      ? Math.round((cotacao.premioEstimado ?? 0) * (1 + agravo / 100))
      : cotacao.premioEstimado

    const updated = patchCotacao(id, {
      status: 'aprovada',
      premioEstimado: premioFinal,
      atualizadoEm: now,
    })

    // Evento: cotacao.aprovada
    const userId = getAuthUserId()
    void eventBus.emit(
      'cotacao.aprovada',
      {
        cotacaoId: id,
        cotacaoNumero: cotacao.numero,
        seguradoNome: cotacao.seguradoNome,
        produtoNome: cotacao.produtoNome,
        premio: premioFinal ?? 0,
        corretorId: cotacao.corretorId,
        corretorNome: '',
        aprovadoPor: userId,
      },
      { tipo: 'cotacao', id },
      userId,
    )

    return updated
  },

  /** Recusar cotação */
  async recusarCotacao(id: string, motivo: string): Promise<Cotacao> {
    await delay(400)
    if (!motivo.trim()) throw new Error('Motivo de recusa é obrigatório.')
    const cotacao = getAllCotacoes().find(c => c.id === id)
    if (!cotacao) throw new NotFoundError('Cotação', id)

    const updated = patchCotacao(id, {
      status: 'recusada',
      atualizadoEm: new Date().toISOString(),
    })

    const userId = getAuthUserId()
    void eventBus.emit(
      'cotacao.recusada',
      {
        cotacaoId: id,
        cotacaoNumero: cotacao.numero,
        seguradoNome: cotacao.seguradoNome,
        produtoNome: cotacao.produtoNome,
        motivo,
        corretorId: cotacao.corretorId,
        corretorNome: '',
      },
      { tipo: 'cotacao', id },
      userId,
    )

    return updated
  },

  /** Solicitar complemento de informação */
  async solicitarComplemento(id: string, motivo: string): Promise<Cotacao> {
    await delay(400)
    const cotacao = getAllCotacoes().find(c => c.id === id)
    if (!cotacao) throw new NotFoundError('Cotação', id)

    const updated = patchCotacao(id, {
      status: 'em_subscricao',
      atualizadoEm: new Date().toISOString(),
    })

    const userId = getAuthUserId()
    void eventBus.emit(
      'cotacao.complemento_solicitado',
      {
        cotacaoId: id,
        cotacaoNumero: cotacao.numero,
        seguradoNome: cotacao.seguradoNome,
        produtoNome: cotacao.produtoNome,
        motivo,
        corretorId: cotacao.corretorId,
        corretorNome: '',
      },
      { tipo: 'cotacao', id },
      userId,
    )

    return updated
  },
}
