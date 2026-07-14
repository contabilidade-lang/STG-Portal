import type { Corretora } from '../types/Corretora'
import { MOCK_CORRETORAS } from '../mocks'
import { delay, NotFoundError } from './_base'

// ─── Runtime store ────────────────────────────────────────────────────────────
const _runtimeCorretoras: Corretora[] = []

function getAll(): Corretora[] {
  return [...MOCK_CORRETORAS, ..._runtimeCorretoras]
}

function patch(id: string, p: Partial<Omit<Corretora, 'id'>>): Corretora {
  const ri = _runtimeCorretoras.findIndex(c => c.id === id)
  if (ri >= 0) { _runtimeCorretoras[ri] = { ..._runtimeCorretoras[ri], ...p }; return _runtimeCorretoras[ri] }
  const mi = (MOCK_CORRETORAS as Corretora[]).findIndex(c => c.id === id)
  if (mi < 0) throw new NotFoundError('Corretora', id)
  ;(MOCK_CORRETORAS as Corretora[])[mi] = { ...(MOCK_CORRETORAS as Corretora[])[mi], ...p }
  return (MOCK_CORRETORAS as Corretora[])[mi]
}

export const corretorasService = {
  async listCorretoras(): Promise<Corretora[]> {
    await delay()
    return getAll()
  },

  async getCorretora(id: string): Promise<Corretora> {
    await delay()
    const found = getAll().find(c => c.id === id)
    if (!found) throw new NotFoundError('Corretora', id)
    return found
  },

  async create(dados: Omit<Corretora, 'id'>): Promise<Corretora> {
    await delay(400)
    const nova: Corretora = { id: `cor-new-${Date.now()}`, ...dados }
    _runtimeCorretoras.push(nova)
    return nova
  },

  async update(id: string, dados: Partial<Omit<Corretora, 'id'>>): Promise<Corretora> {
    await delay(300)
    return patch(id, dados)
  },

  async toggleAtiva(id: string): Promise<Corretora> {
    await delay(200)
    const c = getAll().find(x => x.id === id)
    if (!c) throw new NotFoundError('Corretora', id)
    return patch(id, { ativa: !c.ativa })
  },
}
