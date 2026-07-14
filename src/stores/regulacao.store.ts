import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { EventoRegulacaoFase7, CalculoIndenizacao, ParecerTecnico } from '../types/Regulacao'

// ─── Seed de eventos de regulação ─────────────────────────────────────────────

const SEED_EVENTOS: EventoRegulacaoFase7[] = [
  // sin-001 — Roubo de carga Rodo BR
  { id: 'evt-r-001', sinistroId: 'sin-001', etapa: 'aviso_recebido', descricao: 'Sinistro comunicado pelo segurado via portal.', responsavelId: 'usr-001', responsavelNome: 'Gean Moreira', dataEvento: '2025-08-14T09:00:00Z', documentosVinculados: [] },
  { id: 'evt-r-002', sinistroId: 'sin-001', etapa: 'documentacao_solicitada', descricao: 'Solicitados: BO, NF da carga, declaração do motorista, laudo perito.', observacaoTecnica: 'Carga de eletrônicos — necessário laudo de rastreador veicular.', responsavelId: 'usr-004', responsavelNome: 'Ana Lima', dataEvento: '2025-08-15T10:30:00Z', documentosVinculados: [] },
  { id: 'evt-r-003', sinistroId: 'sin-001', etapa: 'perito_designado', descricao: 'Perito Dr. Roberto Silva designado para vistoria da carga recuperada.', responsavelId: 'usr-004', responsavelNome: 'Ana Lima', dataEvento: '2025-08-16T14:00:00Z', documentosVinculados: [], prestadorId: 'pres-001', prestadorNome: 'Dr. Roberto Silva' },
  // sin-002 — Derramamento químico Nordeste
  { id: 'evt-r-004', sinistroId: 'sin-002', etapa: 'aviso_recebido', descricao: 'Aviso de sinistro registrado. Derramamento de ácido fosfórico na CE-040.', responsavelId: 'usr-003', responsavelNome: 'Ricardo Fontes', dataEvento: '2025-09-02T08:00:00Z', documentosVinculados: [] },
  { id: 'evt-r-005', sinistroId: 'sin-002', etapa: 'documentacao_solicitada', descricao: 'Solicitados: Laudo ambiental, BOPM, NF produto, CTe, relatório CETESB.', responsavelId: 'usr-004', responsavelNome: 'Ana Lima', dataEvento: '2025-09-03T09:15:00Z', documentosVinculados: [] },
  { id: 'evt-r-006', sinistroId: 'sin-002', etapa: 'perito_designado', descricao: 'Dra. Fernanda Costa designada — especialidade RC Ambiental.', responsavelId: 'usr-004', responsavelNome: 'Ana Lima', dataEvento: '2025-09-04T11:00:00Z', documentosVinculados: [], prestadorId: 'pres-002', prestadorNome: 'Dra. Fernanda Costa' },
  // sin-003 — Avaria Trans Sul (aprovado)
  { id: 'evt-r-007', sinistroId: 'sin-003', etapa: 'aviso_recebido', descricao: 'Avaria de carga durante descarga no CD Florianópolis.', responsavelId: 'usr-001', responsavelNome: 'Gean Moreira', dataEvento: '2025-07-10T07:30:00Z', documentosVinculados: [] },
  { id: 'evt-r-008', sinistroId: 'sin-003', etapa: 'documentacao_completa', descricao: 'Documentação completa recebida: NF, fotos danos, laudo técnico.', responsavelId: 'usr-004', responsavelNome: 'Ana Lima', dataEvento: '2025-07-12T14:00:00Z', documentosVinculados: [] },
  { id: 'evt-r-009', sinistroId: 'sin-003', etapa: 'vistoria_realizada', descricao: 'Vistoria realizada por Dr. Marcos Andrade. Dano total em 3 unidades confirmado.', observacaoTecnica: 'Equipamentos de refrigeração. Custo de reposição: R$ 65.000. Franquia: R$ 8.000.', responsavelId: 'usr-004', responsavelNome: 'Ana Lima', dataEvento: '2025-07-15T10:00:00Z', documentosVinculados: [], prestadorId: 'pres-003', prestadorNome: 'Dr. Marcos Andrade' },
  { id: 'evt-r-010', sinistroId: 'sin-003', etapa: 'aprovado', descricao: 'Sinistro aprovado. Indenização: R$ 57.000. Dentro da alçada do subscritor.', responsavelId: 'usr-004', responsavelNome: 'Ana Lima', dataEvento: '2025-07-18T16:00:00Z', documentosVinculados: [] },
]

const SEED_CALCULOS: CalculoIndenizacao[] = [
  {
    sinistroId: 'sin-003',
    lmi: 5_000_000,
    valorReclamado: 65_000,
    franquiaAplicada: 8_000,
    coparticipacao: 0,
    depreciacao: 0,
    ajustes: [],
    valorIndenizacaoFinal: 57_000,
    calculadoPor: 'usr-004',
    calculadoEm: '2025-07-18T15:00:00Z',
  },
]

const SEED_PARECERES: ParecerTecnico[] = [
  {
    id: 'par-001',
    sinistroId: 'sin-003',
    conclusao: 'procedente',
    textoRico: '**Conclusão:** Sinistro procedente. Avaria confirmada por laudo pericial e registros fotográficos.\n\n**Detalhamento:** Os equipamentos de refrigeração sofreram dano total durante a operação de descarga, ocasionado por falha na comunicação entre equipes de logística e receptores. O valor da perda foi confirmado por orçamento de 2 fornecedores distintos.\n\n**Base técnica:** Cobertura prevista na apólice — item 3.2 (Avaria durante operações de carga/descarga).',
    recomendacao: 'Aprovação integral da indenização no valor de R$ 57.000.',
    autoresIds: ['usr-004'],
    emitidoEm: '2025-07-18T15:30:00Z',
    status: 'emitido',
  },
]

// ─── Interface ────────────────────────────────────────────────────────────────

interface RegulacaoState {
  eventos: EventoRegulacaoFase7[]
  calculos: CalculoIndenizacao[]
  pareceres: ParecerTecnico[]

  getEventosBySinistro(sinistroId: string): EventoRegulacaoFase7[]
  addEvento(ev: EventoRegulacaoFase7): void

  getCalculo(sinistroId: string): CalculoIndenizacao | undefined
  salvarCalculo(calculo: CalculoIndenizacao): void

  getParecer(sinistroId: string): ParecerTecnico | undefined
  salvarParecer(parecer: ParecerTecnico): void
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useRegulacaoStore = create<RegulacaoState>()(
  persist(
    (set, get) => ({
      eventos:   SEED_EVENTOS,
      calculos:  SEED_CALCULOS,
      pareceres: SEED_PARECERES,

      getEventosBySinistro(sinistroId) {
        return get().eventos
          .filter(e => e.sinistroId === sinistroId)
          .sort((a, b) => a.dataEvento.localeCompare(b.dataEvento))
      },

      addEvento(ev) {
        set(s => ({ eventos: [...s.eventos, ev] }))
      },

      getCalculo(sinistroId) {
        return get().calculos.find(c => c.sinistroId === sinistroId)
      },

      salvarCalculo(calculo) {
        set(s => ({
          calculos: [
            calculo,
            ...s.calculos.filter(c => c.sinistroId !== calculo.sinistroId),
          ],
        }))
      },

      getParecer(sinistroId) {
        return get().pareceres.find(p => p.sinistroId === sinistroId)
      },

      salvarParecer(parecer) {
        set(s => ({
          pareceres: [
            parecer,
            ...s.pareceres.filter(p => p.sinistroId !== parecer.sinistroId),
          ],
        }))
      },
    }),
    {
      name: 'stg-regulacao',
      version: 1,
      merge(persisted, current) {
        const p = persisted as RegulacaoState
        const existingEvIds = new Set((p.eventos ?? []).map(e => e.id))
        const novosEvs = SEED_EVENTOS.filter(e => !existingEvIds.has(e.id))
        return {
          ...current,
          eventos:   [...(p.eventos ?? []), ...novosEvs],
          calculos:  p.calculos  ?? SEED_CALCULOS,
          pareceres: p.pareceres ?? SEED_PARECERES,
        }
      },
    },
  ),
)
