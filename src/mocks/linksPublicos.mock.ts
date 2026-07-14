import type { LinkPublico } from '../types/AreaCliente'

const agora = new Date()
const diasFuturos = (n: number) => new Date(agora.getTime() + n * 86_400_000).toISOString()
const diasPassados = (n: number) => new Date(agora.getTime() - n * 86_400_000).toISOString()

export const MOCK_LINKS_PUBLICOS: LinkPublico[] = [
  {
    id: 'lnk-001',
    token: 'Ab3Xk9mNpQ2R',
    tipo: 'proposta',
    entidadeTipo: 'cotacao',
    entidadeId: 'cot-001',
    criadoPor: 'usr-004',
    criadoPorNome: 'Carlos Mendes',
    criadoEm: diasPassados(2),
    expiraEm: diasFuturos(5),
    acessos: 3,
    ativo: true,
  },
  {
    id: 'lnk-002',
    token: 'Zp7Wm4nKtY8V',
    tipo: 'proposta',
    entidadeTipo: 'cotacao',
    entidadeId: 'cot-003',
    criadoPor: 'usr-004',
    criadoPorNome: 'Carlos Mendes',
    criadoEm: diasPassados(10),
    expiraEm: diasPassados(3),
    acessadoEm: diasPassados(8),
    acessos: 1,
    ativo: false,
  },
  {
    id: 'lnk-003',
    token: 'Qr2Lx5bNsD9F',
    tipo: 'documento_solicitado',
    entidadeTipo: 'sinistro',
    entidadeId: 'SN-0001',
    criadoPor: 'usr-004',
    criadoPorNome: 'Carlos Mendes',
    criadoEm: diasPassados(1),
    expiraEm: diasFuturos(6),
    acessos: 0,
    ativo: true,
  },
]
