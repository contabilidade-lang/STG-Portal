// ─── Serviço de Subscrição (Fase 7) ──────────────────────────────────────────
import { MOCK_COTACOES } from '../mocks/cotacoes.mock'
import { MOCK_SINISTROS } from '../mocks/sinistros.mock'
import { MOCK_APOLICES } from '../mocks/apolices.mock'
import { MOCK_USERS } from '../mocks/users.mock'
import type { ScoreRisco, RegraAplicada, RegistroDecisao, DecisaoSubscricao } from '../types/Subscricao'
import type { CotacaoSimilar } from '../types/Sinistralidade'
import { useDecisoesStore } from '../stores/decisoes.store'
import { eventBus } from './events/eventBus'

function delay(ms = 300) {
  return new Promise<void>(r => setTimeout(r, ms))
}

function getAuthUserId(): string {
  try {
    const raw = localStorage.getItem('stg-auth')
    if (!raw) return 'usr-004'
    return JSON.parse(raw)?.state?.user?.id ?? 'usr-004'
  } catch {
    return 'usr-004'
  }
}

// ─── CNAE / Produto → risco base ─────────────────────────────────────────────

const PRODUTO_RISCO: Record<string, number> = {
  'prd-001': 60,   // RC Ambiental — alto
  'prd-002': 45,   // Transportes Carga Geral — médio
  'prd-003': 80,   // Transportes Carga Perigosa — muito alto
  'prd-004': 50,   // Carga Frigorificada — médio
  'prd-005': 30,   // Acidentes Pessoais — baixo
}

const PRODUTO_ALCADA = 50_000  // até R$50k subscritor aprovado; acima → supervisor

// ─── calcularScore ────────────────────────────────────────────────────────────

export async function calcularScore(cotacaoId: string): Promise<ScoreRisco> {
  await delay(200)

  const cot = MOCK_COTACOES.find(c => c.id === cotacaoId)
  if (!cot) throw new Error(`Cotação ${cotacaoId} não encontrada`)

  const sinistrosSegurado = MOCK_SINISTROS.filter(s => {
    const apl = MOCK_APOLICES.find(a => a.id === s.apoliceId)
    return apl?.seguradoId === cot.seguradoId
  })

  const aplSegurado = MOCK_APOLICES.filter(a => a.seguradoId === cot.seguradoId && a.status === 'ativa')
  const premioTotal = aplSegurado.reduce((s, a) => s + a.premioTotal, 0) || 1
  const indenizacoes = sinistrosSegurado.reduce((s, si) => s + si.valorPago, 0)
  const reservas     = sinistrosSegurado.reduce((s, si) => s + (si.status === 'regulacao' ? si.valorReserva : 0), 0)
  const sinistralidade = Math.min(((indenizacoes + reservas) / premioTotal) * 100, 100)

  const riscoBase   = PRODUTO_RISCO[cot.produtoId] ?? 50
  const riscoPremio = cot.premioEstimado && cot.premioEstimado > PRODUTO_ALCADA ? 70 : 30
  const riscoSin    = sinistralidade > 60 ? 80 : sinistralidade > 30 ? 50 : 20
  const riscoHistSinistros = Math.min((cot.dadosWizard.sinistrosUltimos5Anos ?? 0) * 20, 80)

  const scoreTotal = Math.round(
    riscoBase            * 0.35 +
    riscoPremio          * 0.20 +
    riscoSin             * 0.30 +
    riscoHistSinistros   * 0.15,
  )

  const categoria: ScoreRisco['categoria'] =
    scoreTotal < 30 ? 'Baixo' :
    scoreTotal < 50 ? 'Médio-Baixo' :
    scoreTotal < 65 ? 'Médio-Alto' :
    scoreTotal < 80 ? 'Alto' : 'Crítico'

  return {
    cotacaoId,
    scoreTotal,
    categoria,
    fatores: [
      { nome: 'Risco do produto/CNAE', peso: 0.35, valor: riscoBase, justificativa: `Produto "${cot.produtoNome}" — perfil de risco ${riscoBase > 65 ? 'alto' : riscoBase > 40 ? 'médio' : 'baixo'}` },
      { nome: 'Prêmio vs. alçada', peso: 0.20, valor: riscoPremio, justificativa: riscoPremio > 50 ? `Prêmio R$${(cot.premioEstimado ?? 0).toLocaleString('pt-BR')} excede a alçada padrão de R$${PRODUTO_ALCADA.toLocaleString('pt-BR')}` : 'Prêmio dentro da alçada padrão' },
      { nome: 'Sinistralidade do segurado', peso: 0.30, valor: riscoSin, justificativa: `Sinistralidade calculada: ${sinistralidade.toFixed(1)}% — ${sinistrosSegurado.length} sinistro(s) histórico(s)` },
      { nome: 'Histórico de sinistros (5 anos)', peso: 0.15, valor: riscoHistSinistros, justificativa: `${cot.dadosWizard.sinistrosUltimos5Anos ?? 0} sinistro(s) declarados nos últimos 5 anos` },
    ],
    calculadoEm: new Date().toISOString(),
  }
}

// ─── avaliarRegras ────────────────────────────────────────────────────────────

export async function avaliarRegras(cotacaoId: string): Promise<RegraAplicada[]> {
  await delay(150)

  const cot = MOCK_COTACOES.find(c => c.id === cotacaoId)
  if (!cot) return []

  const regras: RegraAplicada[] = []

  // R1 — Alçada de prêmio
  const dentroAlcada = (cot.premioEstimado ?? 0) <= PRODUTO_ALCADA
  regras.push({
    regraId: 'r-alcada',
    regraNome: 'Alçada de prêmio',
    passou: dentroAlcada,
    severidade: dentroAlcada ? 'info' : 'warning',
    mensagem: dentroAlcada
      ? `Prêmio R$${(cot.premioEstimado ?? 0).toLocaleString('pt-BR')} dentro da alçada de R$${PRODUTO_ALCADA.toLocaleString('pt-BR')}`
      : `Prêmio R$${(cot.premioEstimado ?? 0).toLocaleString('pt-BR')} excede alçada — requer aprovação sênior`,
  })

  // R2 — Produto de alto risco requer laudo
  const produtoAltoRisco = ['prd-001', 'prd-003'].includes(cot.produtoId)
  regras.push({
    regraId: 'r-laudo-tecnico',
    regraNome: 'Laudo técnico obrigatório',
    passou: !produtoAltoRisco,
    severidade: produtoAltoRisco ? 'warning' : 'info',
    mensagem: produtoAltoRisco
      ? 'Produto exige laudo técnico NR-13 ou licença CETESB anexada'
      : 'Produto não requer laudo técnico específico',
  })

  // R3 — Sinistros declarados > 2 → blocker
  const sinistrosDecl = cot.dadosWizard.sinistrosUltimos5Anos ?? 0
  const sinistrosBlocker = sinistrosDecl >= 4
  const sinistrosWarning = sinistrosDecl >= 2 && sinistrosDecl < 4
  regras.push({
    regraId: 'r-historico-sinistros',
    regraNome: 'Histórico de sinistros',
    passou: sinistrosDecl < 2,
    severidade: sinistrosBlocker ? 'blocker' : sinistrosWarning ? 'warning' : 'info',
    mensagem: sinistrosBlocker
      ? `${sinistrosDecl} sinistros declarados — BLOQUEADO: requer análise da diretoria`
      : sinistrosWarning
      ? `${sinistrosDecl} sinistros declarados — requer justificativa do corretor`
      : `${sinistrosDecl} sinistro(s) nos últimos 5 anos — dentro do aceitável`,
  })

  // R4 — LMI solicitado elevado
  const lmi = cot.dadosWizard.lmiSolicitado ?? 0
  const lmiAlto = lmi > 5_000_000
  regras.push({
    regraId: 'r-lmi',
    regraNome: 'Limite Máximo de Indenização (LMI)',
    passou: !lmiAlto,
    severidade: lmiAlto ? 'warning' : 'info',
    mensagem: lmiAlto
      ? `LMI solicitado R$${lmi.toLocaleString('pt-BR')} é alto — validar capacidade de resseguro`
      : `LMI R$${lmi.toLocaleString('pt-BR')} dentro do padrão`,
  })

  // R5 — Novo segurado com produto de risco
  const apolicesAtivas = MOCK_APOLICES.filter(a => a.seguradoId === cot.seguradoId && a.status === 'ativa')
  const novoSegurado = apolicesAtivas.length === 0
  if (novoSegurado && produtoAltoRisco) {
    regras.push({
      regraId: 'r-novo-segurado-alto-risco',
      regraNome: 'Novo segurado em produto de alto risco',
      passou: false,
      severidade: 'warning',
      mensagem: 'Segurado sem histórico na seguradora solicitando produto de alto risco — avaliar com atenção',
    })
  }

  return regras
}

// ─── getCotacoesSimilares ─────────────────────────────────────────────────────

export async function getCotacoesSimilares(cotacaoId: string, limite = 5): Promise<CotacaoSimilar[]> {
  await delay(100)

  const cot = MOCK_COTACOES.find(c => c.id === cotacaoId)
  if (!cot) return []

  const decisoesStore = useDecisoesStore.getState()

  const similares = MOCK_COTACOES
    .filter(c =>
      c.id !== cotacaoId &&
      c.produtoId === cot.produtoId &&
      (c.status === 'aprovada' || c.status === 'recusada' || c.status === 'emitida'),
    )
    .slice(0, limite)
    .map(c => {
      const dec = decisoesStore.listByCotacao(c.id).find(d => d.tipo === 'subscricao')
      let resultado: CotacaoSimilar['resultado'] = 'aprovada'
      let agravoAplicado: number | undefined

      if (c.status === 'recusada') resultado = 'recusada'
      else if (dec?.decisao && 'tipo' in dec.decisao && dec.decisao.tipo === 'aceitar_com_agravo') {
        resultado = 'aprovada_com_agravo'
        agravoAplicado = (dec.decisao as { percentualAgravo: number }).percentualAgravo
      }

      return {
        cotacaoId: c.id,
        cotacaoNumero: c.numero,
        resultado,
        agravoAplicado,
        premioEstimado: c.premioEstimado,
        seguradoNome: c.seguradoNome,
        decididoEm: dec?.decididoEm,
      }
    })

  return similares
}

// ─── registrarDecisao ─────────────────────────────────────────────────────────

export async function registrarDecisao(
  cotacaoId: string,
  decisao: DecisaoSubscricao,
): Promise<RegistroDecisao> {
  await delay(400)

  const userId = getAuthUserId()
  const user = MOCK_USERS.find(u => u.id === userId)
  const cot  = MOCK_COTACOES.find(c => c.id === cotacaoId)

  const score = await calcularScore(cotacaoId)
  const regras = await avaliarRegras(cotacaoId)

  const id = `dec-${Date.now()}`
  const registro: RegistroDecisao = {
    id,
    cotacaoId,
    tipo: 'subscricao',
    entidadeId: cotacaoId,
    decisao,
    decididoPor: userId,
    decididoPorNome: user?.name ?? 'Desconhecido',
    decididoEm: new Date().toISOString(),
    scoreNoMomento: score.scoreTotal,
    regrasNoMomento: regras,
    valorEnvolvido: cot?.premioEstimado,
  }

  useDecisoesStore.getState().add(registro)

  // Emitir evento no EventBus
  const evtTipo = decisao.tipo === 'recusar' ? 'cotacao.recusada' :
                  decisao.tipo === 'aceitar' || decisao.tipo === 'aceitar_com_agravo' ? 'cotacao.aprovada' :
                  decisao.tipo === 'solicitar_complemento' ? 'cotacao.complemento_solicitado' :
                  'subscricao.decidida'

  await eventBus.emit(
    evtTipo,
    {
      cotacaoId,
      cotacaoNumero: cot?.numero ?? '',
      seguradoNome: cot?.seguradoNome ?? '',
      produtoNome: cot?.produtoNome ?? '',
      corretorId: cot?.corretorId ?? '',
      corretorNome: '',
      corretoraId: cot?.corretoraId ?? '',
      decisao: decisao.tipo,
    },
    { tipo: 'cotacao', id: cotacaoId },
    userId,
  )

  return registro
}
