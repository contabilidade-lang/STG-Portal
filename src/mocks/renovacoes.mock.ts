// ─── Mock de Renovações (Fase 8) ─────────────────────────────────────────────
import type { Renovacao } from '../types/Renovacao'

function diasFuturos(d: number): string {
  const dt = new Date()
  dt.setDate(dt.getDate() + d)
  return dt.toISOString().slice(0, 10)
}

function diasPassados(d: number): string {
  return diasFuturos(-d)
}

export const MOCK_RENOVACOES: Renovacao[] = [
  // monitoramento (90-61d)
  {
    id: 'ren-001', apoliceOriginalId: 'apl-001', apoliceNumero: 'AP-2025-0001',
    seguradoNome: 'Rodo BR Logística Ltda', produtoNome: 'RC Ambiental', produtoId: 'prd-001',
    corretorId: 'usr-001', premioAtual: 28400, vencimentoEm: diasFuturos(80),
    estagio: 'monitoramento', diasAteVencimento: 80,
    ultimaAcaoEm: diasPassados(5), observacoes: ['Cliente satisfeito com cobertura atual'],
  },
  {
    id: 'ren-002', apoliceOriginalId: 'apl-002', apoliceNumero: 'AP-2025-0002',
    seguradoNome: 'Trans Sul Cargas SA', produtoNome: 'Transportes', produtoId: 'prd-002',
    corretorId: 'usr-001', premioAtual: 42180, vencimentoEm: diasFuturos(72),
    estagio: 'monitoramento', diasAteVencimento: 72,
    ultimaAcaoEm: diasPassados(3), observacoes: [],
  },
  {
    id: 'ren-003', apoliceOriginalId: 'apl-003', apoliceNumero: 'AP-2025-0003',
    seguradoNome: 'Vale Log Distribuidora', produtoNome: 'RC Ambiental', produtoId: 'prd-001',
    corretorId: 'usr-002', premioAtual: 19660, vencimentoEm: diasFuturos(65),
    estagio: 'monitoramento', diasAteVencimento: 65,
    ultimaAcaoEm: diasPassados(10), observacoes: [],
  },
  // lembrete (60-46d)
  {
    id: 'ren-004', apoliceOriginalId: 'apl-004', apoliceNumero: 'AP-2025-0004',
    seguradoNome: 'Nordeste Transportes Ltda', produtoNome: 'Transportes', produtoId: 'prd-002',
    corretorId: 'usr-001', premioAtual: 31900, vencimentoEm: diasFuturos(55),
    estagio: 'lembrete', diasAteVencimento: 55,
    ultimaAcaoEm: diasPassados(2), observacoes: ['Comunicação enviada por e-mail'],
  },
  {
    id: 'ren-005', apoliceOriginalId: 'apl-005', apoliceNumero: 'AP-2025-0005',
    seguradoNome: 'Stang Distribuidora SA', produtoNome: 'Vida em Grupo', produtoId: 'prd-004',
    corretorId: 'usr-002', premioAtual: 15200, vencimentoEm: diasFuturos(50),
    estagio: 'lembrete', diasAteVencimento: 50,
    ultimaAcaoEm: diasPassados(7), observacoes: [],
  },
  // pre_cotacao (45-31d)
  {
    id: 'ren-006', apoliceOriginalId: 'apl-006', apoliceNumero: 'AP-2025-0006',
    seguradoNome: 'Quimicos Reunidos SA', produtoNome: 'RC Ambiental', produtoId: 'prd-001',
    corretorId: 'usr-001', premioAtual: 67500, vencimentoEm: diasFuturos(40),
    estagio: 'pre_cotacao', diasAteVencimento: 40,
    ultimaAcaoEm: diasPassados(1), observacoes: ['Cliente solicitou aumento de LMI'],
  },
  {
    id: 'ren-007', apoliceOriginalId: 'apl-007', apoliceNumero: 'AP-2025-0007',
    seguradoNome: 'Logística Centro-Oeste', produtoNome: 'Transportes', produtoId: 'prd-002',
    corretorId: 'usr-003', premioAtual: 22800, vencimentoEm: diasFuturos(34),
    estagio: 'pre_cotacao', diasAteVencimento: 34,
    ultimaAcaoEm: diasPassados(4), observacoes: [],
  },
  // em_negociacao (30-16d)
  {
    id: 'ren-008', apoliceOriginalId: 'apl-008', apoliceNumero: 'AP-2025-0008',
    seguradoNome: 'Metalúrgica Sudeste', produtoNome: 'AP Coletivo', produtoId: 'prd-005',
    corretorId: 'usr-001', premioAtual: 38900, vencimentoEm: diasFuturos(25),
    estagio: 'em_negociacao', diasAteVencimento: 25,
    novaCotacaoId: 'cot-008',
    ultimaAcaoEm: diasPassados(2), observacoes: ['Cotação gerada, aguardando aprovação do cliente'],
  },
  {
    id: 'ren-009', apoliceOriginalId: 'apl-009', apoliceNumero: 'AP-2025-0009',
    seguradoNome: 'Agro Campo Verde', produtoNome: 'RC Ambiental', produtoId: 'prd-001',
    corretorId: 'usr-002', premioAtual: 54300, vencimentoEm: diasFuturos(18),
    estagio: 'em_negociacao', diasAteVencimento: 18,
    novaCotacaoId: 'cot-009',
    ultimaAcaoEm: diasPassados(1), observacoes: [],
  },
  // urgente (15-1d)
  {
    id: 'ren-010', apoliceOriginalId: 'apl-010', apoliceNumero: 'AP-2025-0010',
    seguradoNome: 'Frigo Norte SA', produtoNome: 'Transportes', produtoId: 'prd-002',
    corretorId: 'usr-001', premioAtual: 46700, vencimentoEm: diasFuturos(8),
    estagio: 'urgente', diasAteVencimento: 8,
    novaCotacaoId: 'cot-010',
    ultimaAcaoEm: diasPassados(0), observacoes: ['URGENTE: cliente não respondeu e-mail'],
  },
  {
    id: 'ren-011', apoliceOriginalId: 'apl-011', apoliceNumero: 'AP-2025-0011',
    seguradoNome: 'Construtora Beta', produtoNome: 'RC Ambiental', produtoId: 'prd-001',
    corretorId: 'usr-003', premioAtual: 31200, vencimentoEm: diasFuturos(3),
    estagio: 'urgente', diasAteVencimento: 3,
    ultimaAcaoEm: diasPassados(1), observacoes: [],
  },
  // vencida_sem_renovar
  {
    id: 'ren-012', apoliceOriginalId: 'apl-012', apoliceNumero: 'AP-2025-0012',
    seguradoNome: 'Plastex Embalagens', produtoNome: 'RC Ambiental', produtoId: 'prd-001',
    corretorId: 'usr-002', premioAtual: 18900, vencimentoEm: diasPassados(5),
    estagio: 'vencida_sem_renovar', diasAteVencimento: -5,
    ultimaAcaoEm: diasPassados(5), observacoes: ['Venceu sem contato'],
  },
  // renovada
  {
    id: 'ren-013', apoliceOriginalId: 'apl-013', apoliceNumero: 'AP-2025-0013',
    seguradoNome: 'Frigorífico Sul Ltda', produtoNome: 'Transportes', produtoId: 'prd-002',
    corretorId: 'usr-001', premioAtual: 62100, vencimentoEm: diasPassados(10),
    estagio: 'renovada', diasAteVencimento: -10,
    novaApoliceId: 'apl-020',
    ultimaAcaoEm: diasPassados(12), observacoes: ['Renovada com aumento de 8% no prêmio'],
  },
  {
    id: 'ren-014', apoliceOriginalId: 'apl-014', apoliceNumero: 'AP-2025-0014',
    seguradoNome: 'Cerealista Horizonte', produtoNome: 'RC Ambiental', produtoId: 'prd-001',
    corretorId: 'usr-001', premioAtual: 29800, vencimentoEm: diasPassados(3),
    estagio: 'renovada', diasAteVencimento: -3,
    novaApoliceId: 'apl-021',
    ultimaAcaoEm: diasPassados(4), observacoes: [],
  },
  {
    id: 'ren-015', apoliceOriginalId: 'apl-015', apoliceNumero: 'AP-2025-0015',
    seguradoNome: 'Transporte Certo SA', produtoNome: 'Transportes', produtoId: 'prd-002',
    corretorId: 'usr-002', premioAtual: 35600, vencimentoEm: diasPassados(8),
    estagio: 'renovada', diasAteVencimento: -8,
    novaApoliceId: 'apl-022',
    ultimaAcaoEm: diasPassados(9), observacoes: [],
  },
  // perdida
  {
    id: 'ren-016', apoliceOriginalId: 'apl-016', apoliceNumero: 'AP-2025-0016',
    seguradoNome: 'Distribuidora Pena', produtoNome: 'RC Ambiental', produtoId: 'prd-001',
    corretorId: 'usr-003', premioAtual: 24500, vencimentoEm: diasPassados(15),
    estagio: 'perdida', diasAteVencimento: -15,
    motivoPerda: 'Cliente migrou para outra seguradora com preço 20% menor',
    ultimaAcaoEm: diasPassados(16), observacoes: [],
  },
]
