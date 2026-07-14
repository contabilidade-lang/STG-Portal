import type { Sinistro } from '../types/Sinistro'
import type { DocumentoSinistro } from '../types/Sinistro'
import type { EventoRegulacao } from '../types/Sinistro'

// ─── Sinistros (5 em status variados) ────────────────────────────────────────

export const MOCK_SINISTROS: readonly Sinistro[] = [
  // S1 — apl-002 (Rodo BR) — em regulação
  {
    id: 'sin-001',
    numero: '202501',
    apoliceId: 'apl-002',
    apoliceNumero: '202802',
    seguradoNome: 'Rodo BR Logística S.A.',
    dataAviso: '2025-08-14',
    dataOcorrencia: '2025-08-12',
    tipoOcorrencia: 'Roubo de carga — BR-116 Km 412',
    localOcorrencia: 'BR-116, Km 412, Divisa SP/MG',
    status: 'regulacao',
    valorReserva: 420_000,
    valorPago: 0,
    franquiaAplicada: 20_000,
    reguladorNome: 'Paulo Siqueira',
    observacoes: 'Carga de eletrônicos. BO registrado na 5ª DP de Campinas. Aguardando laudo do perito.',
    criadoEm: '2025-08-14',
  },
  // S2 — apl-006 (Nordeste) — em regulação
  {
    id: 'sin-002',
    numero: '202502',
    apoliceId: 'apl-006',
    apoliceNumero: '202806',
    seguradoNome: 'Nordeste Transportes Ltda',
    dataAviso: '2025-09-02',
    dataOcorrencia: '2025-08-30',
    tipoOcorrencia: 'Derramamento de produto químico — CE-040',
    localOcorrencia: 'CE-040, Km 28, Caucaia/CE',
    status: 'regulacao',
    valorReserva: 280_000,
    valorPago: 0,
    franquiaAplicada: 30_000,
    reguladorNome: 'Fernanda Rocha',
    observacoes: 'Produto: ácido fosfórico. Área afetada de 500m². Laudo ambiental em andamento.',
    criadoEm: '2025-09-02',
  },
  // S3 — apl-003 (Trans Sul) — aprovado aguardando pagamento
  {
    id: 'sin-003',
    numero: '202503',
    apoliceId: 'apl-003',
    apoliceNumero: '202803',
    seguradoNome: 'Trans Sul Cargas e Encomendas Ltda',
    dataAviso: '2025-07-10',
    dataOcorrencia: '2025-07-08',
    tipoOcorrencia: 'Avaria de carga — choque durante descarga',
    localOcorrencia: 'Centro de Distribuição — Florianópolis/SC',
    status: 'aprovado',
    valorReserva: 65_000,
    valorPago: 0,
    franquiaAplicada: 8_000,
    reguladorNome: 'Ana Lima',
    observacoes: 'Mercadoria: equipamentos de refrigeração. Dano total em 3 unidades. Indenização aprovada: R$ 57.000.',
    criadoEm: '2025-07-10',
  },
  // S4 — apl-009 (Stang — vencida) — pago
  {
    id: 'sin-004',
    numero: '202401',
    apoliceId: 'apl-009',
    apoliceNumero: '202701',
    seguradoNome: 'Stang Distribuidora e Transportes Ltda',
    dataAviso: '2024-11-05',
    dataOcorrencia: '2024-11-03',
    tipoOcorrencia: 'Roubo de carga — Rodovia SP-330',
    localOcorrencia: 'SP-330, Km 68, Jundiaí/SP',
    status: 'pago',
    valorReserva: 180_000,
    valorPago: 162_000,
    franquiaAplicada: 15_000,
    reguladorNome: 'Paulo Siqueira',
    observacoes: 'Sinistro encerrado. Pagamento realizado em 10/12/2024.',
    criadoEm: '2024-11-05',
  },
  // S5 — apl-001 (Stang — ativa) — negado
  {
    id: 'sin-005',
    numero: '202505',
    apoliceId: 'apl-001',
    apoliceNumero: '202801',
    seguradoNome: 'Stang Distribuidora e Transportes Ltda',
    dataAviso: '2025-12-20',
    dataOcorrencia: '2025-12-18',
    tipoOcorrencia: 'Contaminação de solo — vazamento de combustível',
    localOcorrencia: 'Pátio interno — Porto Alegre/RS',
    status: 'negado',
    valorReserva: 95_000,
    valorPago: 0,
    franquiaAplicada: 50_000,
    reguladorNome: 'Fernanda Rocha',
    observacoes: 'Negado por ausência de cobertura: poluição gradual não contratada nesta versão da apólice. Segurado foi orientado a contratar na renovação.',
    criadoEm: '2025-12-20',
  },
]

// ─── Documentos por sinistro ──────────────────────────────────────────────────

export const MOCK_DOCUMENTOS_SINISTRO: readonly DocumentoSinistro[] = [
  // sin-001
  { id: 'doc-001-1', sinistroId: 'sin-001', tipo: 'Boletim de Ocorrência', nome: 'BO_5DP_Campinas.pdf',      status: 'recebido', dataEnvio: '2025-08-15' },
  { id: 'doc-001-2', sinistroId: 'sin-001', tipo: 'Nota Fiscal',           nome: 'NF_carga_eletronicos.xml', status: 'recebido', dataEnvio: '2025-08-16' },
  { id: 'doc-001-3', sinistroId: 'sin-001', tipo: 'Laudo Pericial',        nome: 'Laudo_Perito.pdf',         status: 'pendente'  },
  { id: 'doc-001-4', sinistroId: 'sin-001', tipo: 'Orçamento',             nome: 'Orcamento_reposicao.pdf',  status: 'pendente'  },
  // sin-002
  { id: 'doc-002-1', sinistroId: 'sin-002', tipo: 'Laudo Pericial',       nome: 'Laudo_Ambiental_CE040.pdf', status: 'recebido', dataEnvio: '2025-09-10' },
  { id: 'doc-002-2', sinistroId: 'sin-002', tipo: 'Boletim de Ocorrência', nome: 'BO_DETRAN_CE.pdf',         status: 'recebido', dataEnvio: '2025-09-03' },
  { id: 'doc-002-3', sinistroId: 'sin-002', tipo: 'Orçamento',            nome: 'Orcamento_remediacao.pdf',  status: 'pendente'  },
  // sin-003
  { id: 'doc-003-1', sinistroId: 'sin-003', tipo: 'Nota Fiscal',     nome: 'NF_equipamentos_refrig.xml', status: 'recebido', dataEnvio: '2025-07-11' },
  { id: 'doc-003-2', sinistroId: 'sin-003', tipo: 'Fotos',           nome: 'Fotos_dano_carga.zip',       status: 'recebido', dataEnvio: '2025-07-12' },
  { id: 'doc-003-3', sinistroId: 'sin-003', tipo: 'Laudo Pericial',  nome: 'Laudo_avaria.pdf',           status: 'recebido', dataEnvio: '2025-07-18' },
  // sin-004
  { id: 'doc-004-1', sinistroId: 'sin-004', tipo: 'Boletim de Ocorrência', nome: 'BO_Jundiai.pdf',       status: 'recebido', dataEnvio: '2024-11-06' },
  { id: 'doc-004-2', sinistroId: 'sin-004', tipo: 'Nota Fiscal',           nome: 'NF_carga_diversa.xml', status: 'recebido', dataEnvio: '2024-11-07' },
  { id: 'doc-004-3', sinistroId: 'sin-004', tipo: 'Declaração',            nome: 'Declaracao_roubo.pdf', status: 'recebido', dataEnvio: '2024-11-10' },
  // sin-005
  { id: 'doc-005-1', sinistroId: 'sin-005', tipo: 'Laudo Pericial',   nome: 'Laudo_vazamento.pdf',    status: 'recebido', dataEnvio: '2025-12-21' },
  { id: 'doc-005-2', sinistroId: 'sin-005', tipo: 'Carta de Representação', nome: 'Carta_rep.pdf',   status: 'recebido', dataEnvio: '2025-12-22' },
]

// ─── Eventos de regulação ─────────────────────────────────────────────────────

export const MOCK_EVENTOS_REGULACAO: readonly EventoRegulacao[] = [
  // sin-001
  { id: 'evr-001-1', sinistroId: 'sin-001', data: '2025-08-14', tipo: 'aviso',        titulo: 'Aviso de sinistro registrado',        descricao: 'Aviso recebido pelo corretor Gean Moreira.',   responsavelNome: 'Gean Moreira',  internal: false },
  { id: 'evr-001-2', sinistroId: 'sin-001', data: '2025-08-15', tipo: 'documentacao', titulo: 'Documentos iniciais recebidos',       descricao: 'BO e NF recebidos.',                           responsavelNome: 'Ana Lima',      internal: false },
  { id: 'evr-001-3', sinistroId: 'sin-001', data: '2025-08-20', tipo: 'vistoria',     titulo: 'Vistoriador designado',               descricao: 'Paulo Siqueira designado como regulador.',     responsavelNome: 'Ana Lima',      internal: true  },
  { id: 'evr-001-4', sinistroId: 'sin-001', data: '2025-09-05', tipo: 'analise',      titulo: 'Laudo pericial em elaboração',        descricao: 'Perito ainda em campo.',                       responsavelNome: 'Paulo Siqueira', internal: true  },
  // sin-002
  { id: 'evr-002-1', sinistroId: 'sin-002', data: '2025-09-02', tipo: 'aviso',        titulo: 'Aviso de sinistro registrado',        descricao: 'Aviso recebido.',                              responsavelNome: 'Ricardo Fontes', internal: false },
  { id: 'evr-002-2', sinistroId: 'sin-002', data: '2025-09-10', tipo: 'documentacao', titulo: 'Laudo ambiental parcial recebido',   descricao: 'Laudo preliminar de extensão do dano.',        responsavelNome: 'Fernanda Rocha', internal: false },
  // sin-003
  { id: 'evr-003-1', sinistroId: 'sin-003', data: '2025-07-10', tipo: 'aviso',        titulo: 'Aviso de sinistro registrado',        descricao: 'Aviso recebido.',                              responsavelNome: 'Gean Moreira',   internal: false },
  { id: 'evr-003-2', sinistroId: 'sin-003', data: '2025-07-18', tipo: 'documentacao', titulo: 'Documentação completa',              descricao: 'NF, Fotos e Laudo recebidos.',                 responsavelNome: 'Ana Lima',       internal: false },
  { id: 'evr-003-3', sinistroId: 'sin-003', data: '2025-07-25', tipo: 'analise',      titulo: 'Análise de cobertura concluída',     descricao: 'Cobertura confirmada. Indenização: R$ 57.000.', responsavelNome: 'Ana Lima',       internal: true  },
  { id: 'evr-003-4', sinistroId: 'sin-003', data: '2025-08-01', tipo: 'aprovacao',    titulo: 'Sinistro aprovado',                  descricao: 'Aguardando liberação financeira.',             responsavelNome: 'Carlos Mendes',  internal: false },
  // sin-004
  { id: 'evr-004-1', sinistroId: 'sin-004', data: '2024-11-05', tipo: 'aviso',     titulo: 'Aviso registrado',                      descricao: 'Aviso recebido.',                              responsavelNome: 'Gean Moreira',   internal: false },
  { id: 'evr-004-2', sinistroId: 'sin-004', data: '2024-11-20', tipo: 'analise',   titulo: 'Análise concluída',                     descricao: 'Cobertura confirmada.',                        responsavelNome: 'Paulo Siqueira', internal: true  },
  { id: 'evr-004-3', sinistroId: 'sin-004', data: '2024-11-28', tipo: 'aprovacao', titulo: 'Sinistro aprovado',                     descricao: 'Indenização de R$ 162.000 aprovada.',          responsavelNome: 'Ana Lima',       internal: false },
  { id: 'evr-004-4', sinistroId: 'sin-004', data: '2024-12-10', tipo: 'pagamento', titulo: 'Pagamento efetuado',                    descricao: 'TED de R$ 162.000 creditado.',                 responsavelNome: 'Sistema',        internal: false },
  { id: 'evr-004-5', sinistroId: 'sin-004', data: '2024-12-10', tipo: 'encerramento', titulo: 'Sinistro encerrado',                 descricao: 'Processo encerrado com pagamento.',            responsavelNome: 'Ana Lima',       internal: false },
  // sin-005
  { id: 'evr-005-1', sinistroId: 'sin-005', data: '2025-12-20', tipo: 'aviso',   titulo: 'Aviso registrado',                       descricao: 'Aviso recebido.',                              responsavelNome: 'Gean Moreira',   internal: false },
  { id: 'evr-005-2', sinistroId: 'sin-005', data: '2025-12-22', tipo: 'analise', titulo: 'Análise de cobertura',                   descricao: 'Cobertura de poluição gradual não contratada.', responsavelNome: 'Fernanda Rocha',  internal: true  },
  { id: 'evr-005-3', sinistroId: 'sin-005', data: '2025-12-28', tipo: 'negacao', titulo: 'Sinistro negado',                        descricao: 'Sem cobertura contratada para este risco.',    responsavelNome: 'Carlos Mendes',  internal: false },
]
