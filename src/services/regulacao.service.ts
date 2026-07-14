// ─── Serviço de Regulação de Sinistro (Fase 7) ───────────────────────────────
import { MOCK_SINISTROS } from '../mocks/sinistros.mock'
import { MOCK_APOLICES } from '../mocks/apolices.mock'
import { MOCK_PRESTADORES } from '../mocks/prestadores.mock'
import { MOCK_USERS } from '../mocks/users.mock'
import type { EventoRegulacaoFase7, Prestador, CalculoIndenizacao, ParecerTecnico } from '../types/Regulacao'
import type { RegistroDecisao, DecisaoRegulacao } from '../types/Subscricao'
import { useRegulacaoStore } from '../stores/regulacao.store'
import { useDecisoesStore } from '../stores/decisoes.store'
import { eventBus } from './events/eventBus'

function delay(ms = 300) {
  return new Promise<void>(r => setTimeout(r, ms))
}

function getAuthUserId(): string {
  try {
    const raw = localStorage.getItem('stg-auth')
    return JSON.parse(raw ?? '{}')?.state?.user?.id ?? 'usr-004'
  } catch { return 'usr-004' }
}

export async function listEventos(sinistroId: string): Promise<EventoRegulacaoFase7[]> {
  await delay(100)
  return useRegulacaoStore.getState().getEventosBySinistro(sinistroId)
}

export async function adicionarEvento(
  sinistroId: string,
  dados: Omit<EventoRegulacaoFase7, 'id' | 'sinistroId' | 'responsavelId' | 'responsavelNome' | 'dataEvento'>,
): Promise<EventoRegulacaoFase7> {
  await delay(300)

  const userId = getAuthUserId()
  const user = MOCK_USERS.find(u => u.id === userId)

  const ev: EventoRegulacaoFase7 = {
    id: `evt-r-${Date.now()}`,
    sinistroId,
    ...dados,
    responsavelId: userId,
    responsavelNome: user?.name ?? 'Backoffice',
    dataEvento: new Date().toISOString(),
  }

  useRegulacaoStore.getState().addEvento(ev)

  await eventBus.emit(
    'sinistro.movimentacao',
    { sinistroId, etapa: dados.etapa, descricao: dados.descricao },
    { tipo: 'sinistro', id: sinistroId },
    userId,
  )

  return ev
}

export async function listPrestadores(tipo?: Prestador['tipo']): Promise<Prestador[]> {
  await delay(100)
  return tipo
    ? MOCK_PRESTADORES.filter(p => p.tipo === tipo && p.ativo)
    : MOCK_PRESTADORES.filter(p => p.ativo)
}

export async function designarPerito(
  sinistroId: string,
  prestadorId: string,
  observacao: string,
): Promise<EventoRegulacaoFase7> {
  await delay(350)
  const prest = MOCK_PRESTADORES.find(p => p.id === prestadorId)

  const ev = await adicionarEvento(sinistroId, {
    etapa: 'perito_designado',
    descricao: `${prest?.nome ?? 'Perito'} designado para vistoria. ${observacao}`,
    observacaoTecnica: observacao,
    documentosVinculados: [],
    prestadorId,
    prestadorNome: prest?.nome,
  })

  await eventBus.emit(
    'sinistro.perito_designado',
    { sinistroId, prestadorId, prestadorNome: prest?.nome, observacao },
    { tipo: 'sinistro', id: sinistroId },
    getAuthUserId(),
  )

  return ev
}

export async function registrarVistoria(
  sinistroId: string,
  observacoes: string,
  docsAnexos: string[],
): Promise<EventoRegulacaoFase7> {
  await delay(300)

  const ev = await adicionarEvento(sinistroId, {
    etapa: 'vistoria_realizada',
    descricao: `Vistoria realizada. ${observacoes}`,
    observacaoTecnica: observacoes,
    documentosVinculados: docsAnexos,
  })

  await eventBus.emit(
    'sinistro.vistoria_realizada',
    { sinistroId, observacoes, documentos: docsAnexos },
    { tipo: 'sinistro', id: sinistroId },
    getAuthUserId(),
  )

  return ev
}

export async function getCalculo(sinistroId: string): Promise<CalculoIndenizacao | null> {
  await delay(100)
  return useRegulacaoStore.getState().getCalculo(sinistroId) ?? null
}

export async function salvarCalculo(
  sinistroId: string,
  dados: Omit<CalculoIndenizacao, 'sinistroId' | 'calculadoPor' | 'calculadoEm'>,
): Promise<CalculoIndenizacao> {
  await delay(300)

  const userId = getAuthUserId()
  const calculo: CalculoIndenizacao = {
    sinistroId,
    ...dados,
    calculadoPor: userId,
    calculadoEm: new Date().toISOString(),
  }

  useRegulacaoStore.getState().salvarCalculo(calculo)

  await eventBus.emit(
    'sinistro.calculo_atualizado',
    { sinistroId, valorFinal: calculo.valorIndenizacaoFinal },
    { tipo: 'sinistro', id: sinistroId },
    userId,
  )

  return calculo
}

export async function getParecer(sinistroId: string): Promise<ParecerTecnico | null> {
  await delay(100)
  return useRegulacaoStore.getState().getParecer(sinistroId) ?? null
}

export async function salvarParecer(
  sinistroId: string,
  dados: Omit<ParecerTecnico, 'id' | 'sinistroId' | 'autoresIds' | 'emitidoEm'>,
): Promise<ParecerTecnico> {
  await delay(400)

  const userId = getAuthUserId()
  const parecer: ParecerTecnico = {
    id: `par-${Date.now()}`,
    sinistroId,
    ...dados,
    autoresIds: [userId],
    emitidoEm: new Date().toISOString(),
  }

  useRegulacaoStore.getState().salvarParecer(parecer)

  if (dados.status === 'emitido') {
    await eventBus.emit(
      'sinistro.parecer_emitido',
      { sinistroId, conclusao: dados.conclusao, recomendacao: dados.recomendacao },
      { tipo: 'sinistro', id: sinistroId },
      userId,
    )
  }

  return parecer
}

// ─── Calcular alçada ─────────────────────────────────────────────────────────

export function calcularAlcada(valor: number): { nivel: string; label: string } {
  if (valor <= 50_000) return { nivel: 'subscritor', label: 'Subscritor pode aprovar' }
  if (valor <= 200_000) return { nivel: 'supervisor', label: 'Requer supervisor' }
  return { nivel: 'diretoria', label: 'Requer diretoria' }
}

// ─── registrarDecisaoRegulacao ────────────────────────────────────────────────

export async function registrarDecisaoRegulacao(
  sinistroId: string,
  decisao: DecisaoRegulacao,
): Promise<RegistroDecisao> {
  await delay(400)

  const userId = getAuthUserId()
  const user = MOCK_USERS.find(u => u.id === userId)
  const sin = MOCK_SINISTROS.find(s => s.id === sinistroId)

  let etapa: EventoRegulacaoFase7['etapa'] = 'aprovado'
  let evtTipo: 'sinistro.aprovado' | 'sinistro.negado' = 'sinistro.aprovado'

  if (decisao.tipo === 'negar') { etapa = 'negado'; evtTipo = 'sinistro.negado' }
  else if (decisao.tipo === 'encaminhar') etapa = 'aprovacao_pendente'

  const descr = decisao.tipo === 'aprovar'
    ? `Sinistro aprovado — valor: R$${decisao.valorIndenizacao.toLocaleString('pt-BR')}`
    : decisao.tipo === 'negar'
    ? `Sinistro negado — motivo: ${decisao.motivo}`
    : `Sinistro encaminhado para supervisor — motivo: ${decisao.motivo}`

  await adicionarEvento(sinistroId, {
    etapa,
    descricao: descr,
    documentosVinculados: [],
  })

  const id = `dec-${Date.now()}`
  const registro: RegistroDecisao = {
    id,
    cotacaoId: sinistroId,
    tipo: 'regulacao',
    entidadeId: sinistroId,
    decisao,
    decididoPor: userId,
    decididoPorNome: user?.name ?? 'Backoffice',
    decididoEm: new Date().toISOString(),
    valorEnvolvido: decisao.tipo === 'aprovar' ? decisao.valorIndenizacao : sin?.valorReserva,
  }

  useDecisoesStore.getState().add(registro)

  if (decisao.tipo !== 'encaminhar') {
    await eventBus.emit(
      evtTipo,
      { sinistroId, seguradoNome: sin?.seguradoNome ?? '' },
      { tipo: 'sinistro', id: sinistroId },
      userId,
    )
  }

  return registro
}
