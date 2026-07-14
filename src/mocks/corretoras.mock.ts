import type { Corretora } from '../types/Corretora'

export const MOCK_CORRETORAS: readonly Corretora[] = [
  {
    id: 'cor-001',
    razaoSocial: 'Intact Corretores de Seguros Ltda',
    cnpj: '12.345.678/0001-90',
    susep: '10.0218.06',
    comissaoPct: 25,
    ativa: true,
    email: 'operacoes@intactseguros.com.br',
    telefone: '(11) 3847-2200',
  },
  {
    id: 'cor-002',
    razaoSocial: 'Log Brasil Corretora de Seguros S.A.',
    cnpj: '98.765.432/0001-11',
    susep: '10.1524.09',
    comissaoPct: 22,
    ativa: true,
    email: 'sinistros@logbrasil.com.br',
    telefone: '(21) 2233-4455',
  },
]
