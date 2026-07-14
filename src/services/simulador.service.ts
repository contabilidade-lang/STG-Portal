import type { ProdutoSeguro } from '../types/Produto'

// ─── tipos locais ─────────────────────────────────────────────────────────────
export type ProdutoSimulacao = 'rc_ambiental' | 'transportes' | 'vida' | 'ap'

export interface ParamsRcAmbiental {
  faturamentoAnual: number      // R$
  cnae: string
  lmi: number                   // Limite máximo de indenização R$
  franquia: 'basica' | 'media' | 'ampla'
}

export interface ParamsTransportes {
  frota: number
  tipoCarga: 'geral' | 'frigorificada' | 'perigosa' | 'granel' | 'eletronicos'
  rota: 'local' | 'regional' | 'nacional'
  lmi: number
}

export interface ParamsVida {
  numVidas: number
  faixaEtariaMedia: number      // anos
  capitalPorVida: number        // R$
}

export interface ParamsAP {
  numPessoas: number
  nivelRisco: 'baixo' | 'medio' | 'alto'
  capital: number
}

export type ParamsSimulacao =
  | ({ produto: 'rc_ambiental' } & ParamsRcAmbiental)
  | ({ produto: 'transportes' } & ParamsTransportes)
  | ({ produto: 'vida' } & ParamsVida)
  | ({ produto: 'ap' } & ParamsAP)

export interface PremioEstimado {
  produto: ProdutoSimulacao
  premioAnual: number
  premioMensal: number
  comissaoEstimada: number      // 15% do prêmio
  params: ParamsSimulacao
  calculadoEm: string
}

export interface DraftWizard {
  produtoId: string
  premioEstimado: number
  dadosProposta: Record<string, unknown>
}

// ─── fatores por CNAE (RC Ambiental) ─────────────────────────────────────────
const FATOR_CNAE: Record<string, number> = {
  'industria_quimica': 2.4,
  'petroleo_gas': 2.8,
  'mineracao': 2.2,
  'agricultura': 1.3,
  'transporte_residuos': 1.9,
  'construcao': 1.5,
  'energia': 1.7,
  'alimentos': 1.1,
  'textil': 1.2,
  'comercio_geral': 1.0,
}

const FATOR_FRANQUIA: Record<string, number> = {
  basica: 1.15,
  media: 1.0,
  ampla: 0.85,
}

const FATOR_CARGA: Record<string, number> = {
  geral: 1.0,
  frigorificada: 1.3,
  perigosa: 2.1,
  granel: 0.9,
  eletronicos: 1.8,
}

const FATOR_ROTA: Record<string, number> = {
  local: 0.8,
  regional: 1.0,
  nacional: 1.4,
}

const FATOR_RISCO_AP: Record<string, number> = {
  baixo: 0.8,
  medio: 1.2,
  alto: 1.9,
}

// ─── simular ──────────────────────────────────────────────────────────────────
export function simular(params: ParamsSimulacao): PremioEstimado {
  let premioAnual = 0

  switch (params.produto) {
    case 'rc_ambiental': {
      const baseRate = 0.0018  // 0.18% do faturamento
      const fatorCnae = FATOR_CNAE[params.cnae] ?? 1.2
      const fatorFranquia = FATOR_FRANQUIA[params.franquia]
      const fatorLmi = Math.pow(params.lmi / 500_000, 0.6)
      premioAnual = params.faturamentoAnual * baseRate * fatorCnae * fatorFranquia * fatorLmi
      premioAnual = Math.max(premioAnual, 3_500)
      break
    }
    case 'transportes': {
      const basePorVeiculo = 2_800
      const fatorCarga = FATOR_CARGA[params.tipoCarga]
      const fatorRota = FATOR_ROTA[params.rota]
      const fatorLmi = Math.pow(params.lmi / 1_000_000, 0.5)
      premioAnual = params.frota * basePorVeiculo * fatorCarga * fatorRota * fatorLmi
      premioAnual = Math.max(premioAnual, 1_800)
      break
    }
    case 'vida': {
      const taxaBase = faixaEtariaParaTaxa(params.faixaEtariaMedia)
      premioAnual = params.numVidas * params.capitalPorVida * taxaBase
      premioAnual = Math.max(premioAnual, 600 * params.numVidas)
      break
    }
    case 'ap': {
      const fatorRisco = FATOR_RISCO_AP[params.nivelRisco]
      const taxaAP = 0.0025
      premioAnual = params.numPessoas * params.capital * taxaAP * fatorRisco
      premioAnual = Math.max(premioAnual, 400 * params.numPessoas)
      break
    }
  }

  // Arredonda para múltiplo de 50
  premioAnual = Math.round(premioAnual / 50) * 50

  return {
    produto: params.produto,
    premioAnual,
    premioMensal: Math.round(premioAnual / 12),
    comissaoEstimada: Math.round(premioAnual * 0.15),
    params,
    calculadoEm: new Date().toISOString(),
  }
}

function faixaEtariaParaTaxa(faixa: number): number {
  if (faixa < 30) return 0.0008
  if (faixa < 40) return 0.0012
  if (faixa < 50) return 0.0020
  if (faixa < 60) return 0.0035
  return 0.0060
}

// ─── converterEmCotacao ───────────────────────────────────────────────────────
// Popula o wizard.store draft e retorna o ID do rascunho para navegação
export function converterEmCotacao(simulacao: PremioEstimado): DraftWizard {
  const produtoIdMap: Record<ProdutoSimulacao, string> = {
    rc_ambiental: 'PRD-001',
    transportes: 'PRD-002',
    vida: 'PRD-003',
    ap: 'PRD-004',
  }

  const draft: DraftWizard = {
    produtoId: produtoIdMap[simulacao.produto],
    premioEstimado: simulacao.premioAnual,
    dadosProposta: simulacao.params as Record<string, unknown>,
  }

  // Persiste no sessionStorage para o wizard ler ao montar
  sessionStorage.setItem('stg-simulador-draft', JSON.stringify(draft))

  return draft
}

// ─── CNAE options ─────────────────────────────────────────────────────────────
export const CNAE_OPTIONS = Object.keys(FATOR_CNAE).map(key => ({
  value: key,
  label: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
}))
