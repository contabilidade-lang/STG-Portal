// ─── Types de Sinistralidade e Perfil de Corretor ─────────────────────────────

export interface SinistralidadeSegurado {
  seguradoId: string
  janela: '12m' | '24m' | '36m' | 'total'
  premioTotal: number
  indenizacoesPagas: number
  reservasAtivas: number
  sinistralidadePct: number    // (indenizacoes + reservas) / premio * 100
  sinistrosContagem: number
}

export interface PerfilCorretor {
  corretorId: string
  corretorNome: string
  producao12m: number
  apolicesAtivas: number
  taxaAprovacao: number        // %
  sinistralidadeCarteira: number  // %
  rankingPosicao: number
  rankingTotal: number
}

export interface CotacaoSimilar {
  cotacaoId: string
  cotacaoNumero: string
  resultado: 'aprovada' | 'aprovada_com_agravo' | 'recusada'
  agravoAplicado?: number      // % se aprovada_com_agravo
  premioEstimado?: number
  seguradoNome: string
  decididoEm?: string
}
