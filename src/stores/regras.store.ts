import { create } from 'zustand'

// ─── Tipos ────────────────────────────────────────────────────────────────────

export type RegraCampo =
  | 'premioEstimado'
  | 'segurado.cnaeRisco'
  | 'corretor.sinistralidade'
  | 'apolice.lmi'
  | 'segurado.tipo'
  | 'produto.ramo'

export type RegraOperador = '>' | '<' | '=' | '>=' | '<=' | 'contém' | 'entre'

export type RegraAcao =
  | 'exigir_aprovacao_backoffice'
  | 'exigir_aprovacao_supervisor'
  | 'aplicar_agravo'
  | 'recusar_automatico'

export interface Regra {
  id: string
  nome: string
  campo: RegraCampo
  operador: RegraOperador
  valor: string
  acao: RegraAcao
  agravoPercent?: number   // usado quando acao=aplicar_agravo
  prioridade: number       // 1–100 (menor = mais prioritária)
  ativa: boolean
  criadaEm: string
}

// ─── Estado ───────────────────────────────────────────────────────────────────

interface RegrasState {
  regras: Regra[]
  add: (r: Omit<Regra, 'id' | 'criadaEm'>) => Regra
  update: (id: string, patch: Partial<Omit<Regra, 'id' | 'criadaEm'>>) => void
  toggle: (id: string) => void
  remove: (id: string) => void
}

// ─── Seed inicial ─────────────────────────────────────────────────────────────

const INITIAL_REGRAS: Regra[] = [
  {
    id: 'reg-001',
    nome: 'Aprovação manual acima de R$ 100k',
    campo: 'premioEstimado',
    operador: '>',
    valor: '100000',
    acao: 'exigir_aprovacao_backoffice',
    prioridade: 10,
    ativa: true,
    criadaEm: '2025-06-01T10:00:00Z',
  },
  {
    id: 'reg-002',
    nome: 'Aprovação supervisor acima de R$ 500k',
    campo: 'premioEstimado',
    operador: '>',
    valor: '500000',
    acao: 'exigir_aprovacao_supervisor',
    prioridade: 5,
    ativa: true,
    criadaEm: '2025-06-01T10:05:00Z',
  },
  {
    id: 'reg-003',
    nome: 'Agravo automático — CNAE de risco elevado',
    campo: 'segurado.cnaeRisco',
    operador: '=',
    valor: 'alto',
    acao: 'aplicar_agravo',
    agravoPercent: 20,
    prioridade: 20,
    ativa: true,
    criadaEm: '2025-06-15T09:00:00Z',
  },
  {
    id: 'reg-004',
    nome: 'Recusa automática — sinistralidade corretor > 80%',
    campo: 'corretor.sinistralidade',
    operador: '>',
    valor: '80',
    acao: 'recusar_automatico',
    prioridade: 3,
    ativa: false,
    criadaEm: '2025-06-20T14:00:00Z',
  },
  {
    id: 'reg-005',
    nome: 'Aprovação manual — produto Carga Perigosa',
    campo: 'produto.ramo',
    operador: 'contém',
    valor: 'carga_perigosa',
    acao: 'exigir_aprovacao_backoffice',
    prioridade: 15,
    ativa: true,
    criadaEm: '2025-07-01T08:00:00Z',
  },
  {
    id: 'reg-006',
    nome: 'Aprovação manual — LMI acima de R$ 4M',
    campo: 'apolice.lmi',
    operador: '>',
    valor: '4000000',
    acao: 'exigir_aprovacao_supervisor',
    prioridade: 8,
    ativa: true,
    criadaEm: '2025-07-05T11:00:00Z',
  },
]

let _seq = 100

export const useRegrasStore = create<RegrasState>((set) => ({
  regras: INITIAL_REGRAS,

  add(data) {
    const nova: Regra = {
      ...data,
      id: `reg-new-${++_seq}`,
      criadaEm: new Date().toISOString(),
    }
    set(state => ({ regras: [...state.regras, nova] }))
    return nova
  },

  update(id, patch) {
    set(state => ({
      regras: state.regras.map(r => r.id === id ? { ...r, ...patch } : r),
    }))
  },

  toggle(id) {
    set(state => ({
      regras: state.regras.map(r => r.id === id ? { ...r, ativa: !r.ativa } : r),
    }))
  },

  remove(id) {
    set(state => ({ regras: state.regras.filter(r => r.id !== id) }))
  },
}))

// ─── Labels para UI ───────────────────────────────────────────────────────────

export const CAMPO_LABELS: Record<RegraCampo, string> = {
  'premioEstimado':        'Prêmio estimado (R$)',
  'segurado.cnaeRisco':    'Risco do CNAE do segurado',
  'corretor.sinistralidade': 'Sinistralidade do corretor (%)',
  'apolice.lmi':           'LMI solicitado (R$)',
  'segurado.tipo':         'Tipo de segurado (PF/PJ)',
  'produto.ramo':          'Ramo do produto',
}

export const ACAO_LABELS: Record<RegraAcao, string> = {
  'exigir_aprovacao_backoffice': 'Exigir aprovação do backoffice',
  'exigir_aprovacao_supervisor': 'Exigir aprovação do supervisor',
  'aplicar_agravo':              'Aplicar agravo (%)',
  'recusar_automatico':          'Recusar automaticamente',
}

export const OPERADOR_LABELS: Record<RegraOperador, string> = {
  '>':     'maior que',
  '<':     'menor que',
  '=':     'igual a',
  '>=':    'maior ou igual a',
  '<=':    'menor ou igual a',
  'contém':'contém',
  'entre': 'entre',
}
