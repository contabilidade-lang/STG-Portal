import type { Produto } from '../types/Produto'

export const MOCK_PRODUTOS: readonly Produto[] = [
  {
    id: 'prd-001',
    codigo: 'RCA-001',
    nome: 'RC Ambiental — Riscos Operacionais',
    ramo: 'RC Ambiental',
    ativo: true,
    descricao: 'Cobertura de responsabilidade civil por danos ambientais causados em operações industriais e logísticas.',
    coberturasTipos: ['Danos Materiais', 'Danos Corporais', 'Poluição Gradual', 'Remediação', 'Danos Morais'],
  },
  {
    id: 'prd-002',
    codigo: 'TRP-001',
    nome: 'Transportes — Carga Geral',
    ramo: 'Transportes',
    ativo: true,
    descricao: 'Seguro de transporte de cargas nacionais por modais rodoviário e ferroviário.',
    coberturasTipos: ['Danos Materiais', 'Roubo', 'Avaria', 'Desaparecimento', 'Transbordo', 'Lucros Cessantes'],
  },
  {
    id: 'prd-003',
    codigo: 'TRP-002',
    nome: 'Transportes — Carga Perigosa',
    ramo: 'Transportes',
    ativo: true,
    descricao: 'Seguro para transporte de produtos classificados como cargas perigosas (IMDG/ADR).',
    coberturasTipos: ['Danos Materiais', 'Danos Corporais', 'Roubo', 'Avaria', 'RC Cruzada'],
  },
  {
    id: 'prd-004',
    codigo: 'VDA-001',
    nome: 'Vida em Grupo — Colaboradores',
    ramo: 'Vida',
    ativo: true,
    descricao: 'Seguro de vida coletivo para colaboradores de empresas.',
    coberturasTipos: ['Morte Acidental', 'Invalidez Permanente', 'Despesas Médicas'],
  },
  {
    id: 'prd-005',
    codigo: 'APE-001',
    nome: 'Acidentes Pessoais — Motoristas',
    ramo: 'AP',
    ativo: true,
    descricao: 'Cobertura de acidentes pessoais para motoristas profissionais.',
    coberturasTipos: ['Morte Acidental', 'Invalidez Permanente', 'Acidente Pessoal', 'Despesas Médicas'],
  },
]
