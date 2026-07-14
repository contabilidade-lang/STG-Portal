import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { RegistroDecisao, DecisaoSubscricao, DecisaoRegulacao } from '../types/Subscricao'

// ─── Seed histórico de decisões ───────────────────────────────────────────────

const SEED_DECISOES: RegistroDecisao[] = [
  {
    id: 'dec-001',
    cotacaoId: 'cot-003',
    tipo: 'subscricao',
    entidadeId: 'cot-003',
    decisao: { tipo: 'aceitar' } as DecisaoSubscricao,
    decididoPor: 'usr-004',
    decididoPorNome: 'Ana Lima',
    decididoEm: '2025-07-09T10:30:00Z',
    scoreNoMomento: 42,
    valorEnvolvido: 55_200,
  },
  {
    id: 'dec-002',
    cotacaoId: 'cot-001',
    tipo: 'subscricao',
    entidadeId: 'cot-001',
    decisao: { tipo: 'aceitar_com_agravo', percentualAgravo: 8, justificativa: 'CNAE requer margem adicional por histórico da região.' } as DecisaoSubscricao,
    decididoPor: 'usr-004',
    decididoPorNome: 'Ana Lima',
    decididoEm: '2025-07-02T14:15:00Z',
    scoreNoMomento: 61,
    valorEnvolvido: 48_420,
  },
  {
    id: 'dec-003',
    cotacaoId: 'cot-005',
    tipo: 'subscricao',
    entidadeId: 'cot-005',
    decisao: { tipo: 'recusar', motivo: 'Histórico de sinistros acima do limite de alçada.', motivoInterno: 'Segurado com 4 sinistros nos últimos 3 anos, sinistralidade 142%.' } as DecisaoSubscricao,
    decididoPor: 'usr-004',
    decididoPorNome: 'Ana Lima',
    decididoEm: '2025-06-25T09:00:00Z',
    scoreNoMomento: 87,
    valorEnvolvido: 8_400,
  },
  {
    id: 'dec-004',
    cotacaoId: 'sin-003',
    tipo: 'regulacao',
    entidadeId: 'sin-003',
    decisao: { tipo: 'aprovar', valorIndenizacao: 57_000, observacao: 'Sinistro procedente conforme laudo pericial.' } as DecisaoRegulacao,
    decididoPor: 'usr-004',
    decididoPorNome: 'Ana Lima',
    decididoEm: '2025-07-18T16:20:00Z',
    valorEnvolvido: 57_000,
  },
  {
    id: 'dec-005',
    cotacaoId: 'sin-004',
    tipo: 'regulacao',
    entidadeId: 'sin-004',
    decisao: { tipo: 'aprovar', valorIndenizacao: 162_000, observacao: 'Roubo confirmado por BO e rastreamento.' } as DecisaoRegulacao,
    decididoPor: 'usr-004',
    decididoPorNome: 'Ana Lima',
    decididoEm: '2024-11-20T11:00:00Z',
    valorEnvolvido: 162_000,
  },
  {
    id: 'dec-006',
    cotacaoId: 'cot-002',
    tipo: 'subscricao',
    entidadeId: 'cot-002',
    decisao: { tipo: 'solicitar_complemento', documentos: ['Licença ANTT atualizada', 'Laudo técnico dos equipamentos'], observacao: 'Necessário para carga perigosa acima de LMI 4M.' } as DecisaoSubscricao,
    decididoPor: 'usr-004',
    decididoPorNome: 'Ana Lima',
    decididoEm: '2025-07-06T13:45:00Z',
    scoreNoMomento: 68,
    valorEnvolvido: 62_400,
  },
]

// ─── Interface do store ────────────────────────────────────────────────────────

interface DecisoesState {
  registros: RegistroDecisao[]
  // Actions
  add(registro: RegistroDecisao): void
  listByCotacao(cotacaoId: string): RegistroDecisao[]
  listByEntidade(entidadeId: string): RegistroDecisao[]
  listByUser(userId: string): RegistroDecisao[]
  getById(id: string): RegistroDecisao | undefined
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useDecisoesStore = create<DecisoesState>()(
  persist(
    (set, get) => ({
      registros: SEED_DECISOES,

      add(registro) {
        set(s => ({ registros: [registro, ...s.registros] }))
      },

      listByCotacao(cotacaoId) {
        return get().registros.filter(r => r.cotacaoId === cotacaoId)
      },

      listByEntidade(entidadeId) {
        return get().registros.filter(r => r.entidadeId === entidadeId)
      },

      listByUser(userId) {
        return get().registros.filter(r => r.decididoPor === userId)
      },

      getById(id) {
        return get().registros.find(r => r.id === id)
      },
    }),
    {
      name: 'stg-decisoes',
      version: 1,
      // Merge seed com registros persistidos (novos ficam na frente)
      merge(persisted, current) {
        const p = persisted as DecisoesState
        const existingIds = new Set(p.registros?.map(r => r.id) ?? [])
        const seedNovos = SEED_DECISOES.filter(s => !existingIds.has(s.id))
        return {
          ...current,
          registros: [...(p.registros ?? []), ...seedNovos],
        }
      },
    },
  ),
)
