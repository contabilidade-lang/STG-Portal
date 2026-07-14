import type { EventType } from '../../types/Event'

// ─── Tipos do Catálogo ────────────────────────────────────────────────────────

export type TipoResolucao =
  | 'dono_da_cotacao'
  | 'corretor_da_apolice'
  | 'todos_backoffice'
  | 'segurado_da_apolice'
  | 'admin_estatico'
  | 'corretor_do_sinistro'

export interface EventDestinatario {
  role: 'corretor' | 'backoffice' | 'admin' | 'segurado_mock'
  tipoResolucao: TipoResolucao
  canais: Array<'in_app' | 'email'>
}

export interface EventDefinition {
  tipo: EventType
  descricao: string
  categoria: 'cotacao' | 'apolice' | 'endosso' | 'parcela' | 'sinistro' | 'sistema'
  destinatarios: EventDestinatario[]
  templateEmail?: string
  toneNotificacao: 'info' | 'success' | 'warning' | 'danger'
  payloadExemplo?: Record<string, unknown>
}

// ─── Catálogo Completo ────────────────────────────────────────────────────────

export const EVENT_CATALOG: EventDefinition[] = [
  // ═══════ COTAÇÕES ════════════════════════════════════════════════════════════
  {
    tipo: 'cotacao.criada',
    descricao: 'Uma nova cotação foi criada pelo corretor',
    categoria: 'cotacao',
    destinatarios: [
      { role: 'backoffice', tipoResolucao: 'todos_backoffice', canais: ['in_app'] },
    ],
    toneNotificacao: 'info',
    payloadExemplo: {
      cotacaoId: 'cot-001', cotacaoNumero: '20290', seguradoNome: 'Empresa ABC',
      produtoNome: 'RC Ambiental', corretorId: 'usr-001', corretorNome: 'Gean Moreira', corretoraId: 'cor-001',
    },
  },
  {
    tipo: 'cotacao.aprovada',
    descricao: 'Uma cotação foi aprovada pelo backoffice',
    categoria: 'cotacao',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'dono_da_cotacao', canais: ['in_app', 'email'] },
    ],
    templateEmail: 'cotacao-aprovada',
    toneNotificacao: 'success',
    payloadExemplo: {
      cotacaoId: 'cot-001', cotacaoNumero: '20290', seguradoNome: 'Empresa ABC',
      produtoNome: 'RC Ambiental', premio: 48420, corretorId: 'usr-001',
      corretorNome: 'Gean Moreira', aprovadoPor: 'Ana Costa',
    },
  },
  {
    tipo: 'cotacao.recusada',
    descricao: 'Uma cotação foi recusada pelo backoffice',
    categoria: 'cotacao',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'dono_da_cotacao', canais: ['in_app', 'email'] },
    ],
    templateEmail: 'cotacao-recusada',
    toneNotificacao: 'danger',
    payloadExemplo: {
      cotacaoId: 'cot-001', cotacaoNumero: '20290', seguradoNome: 'Empresa ABC',
      produtoNome: 'RC Ambiental', motivo: 'Risco fora do apetite atual', corretorId: 'usr-001', corretorNome: 'Gean Moreira',
    },
  },
  {
    tipo: 'cotacao.complemento_solicitado',
    descricao: 'O backoffice solicitou informações complementares para a cotação',
    categoria: 'cotacao',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'dono_da_cotacao', canais: ['in_app', 'email'] },
    ],
    templateEmail: 'cotacao-complemento',
    toneNotificacao: 'warning',
    payloadExemplo: {
      cotacaoId: 'cot-001', cotacaoNumero: '20290', seguradoNome: 'Empresa ABC',
      produtoNome: 'RC Ambiental', motivo: 'Necessitamos do laudo de vistoria', corretorId: 'usr-001', corretorNome: 'Gean Moreira',
    },
  },

  // ═══════ APÓLICES ════════════════════════════════════════════════════════════
  {
    tipo: 'apolice.emitida',
    descricao: 'Uma apólice foi emitida a partir de uma cotação aprovada',
    categoria: 'apolice',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app', 'email'] },
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'apolice-emitida',
    toneNotificacao: 'success',
    payloadExemplo: {
      apoliceId: 'apl-001', apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora',
      seguradoId: 'seg-001', produtoNome: 'RC Ambiental', premioTotal: 48420,
      vigenciaInicio: '2025-07-09', vigenciaFim: '2026-07-09', corretorId: 'usr-001', corretorNome: 'Gean Moreira',
    },
  },
  {
    tipo: 'apolice.cancelada',
    descricao: 'Uma apólice foi cancelada',
    categoria: 'apolice',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app', 'email'] },
      { role: 'backoffice', tipoResolucao: 'todos_backoffice', canais: ['in_app'] },
    ],
    templateEmail: 'apolice-cancelada',
    toneNotificacao: 'danger',
    payloadExemplo: {
      apoliceId: 'apl-001', apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora',
      produtoNome: 'RC Ambiental', motivo: 'Solicitação do segurado', corretorId: 'usr-001', corretorNome: 'Gean Moreira',
    },
  },
  {
    tipo: 'apolice.vence_em_60d',
    descricao: 'Uma apólice vence em 60 dias — alerta de renovação antecipada',
    categoria: 'apolice',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app', 'email'] },
    ],
    templateEmail: 'renovacao-proxima',
    toneNotificacao: 'info',
    payloadExemplo: {
      apoliceId: 'apl-001', apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora',
      produtoNome: 'RC Ambiental', vigenciaFim: '2026-07-09', diasRestantes: 60,
      corretorId: 'usr-001', corretorNome: 'Gean Moreira', premioTotal: 48420,
    },
  },
  {
    tipo: 'apolice.vence_em_30d',
    descricao: 'Uma apólice vence em 30 dias — alerta urgente de renovação',
    categoria: 'apolice',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app', 'email'] },
    ],
    templateEmail: 'renovacao-proxima',
    toneNotificacao: 'warning',
    payloadExemplo: {
      apoliceId: 'apl-001', apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora',
      produtoNome: 'RC Ambiental', vigenciaFim: '2026-07-09', diasRestantes: 30,
      corretorId: 'usr-001', corretorNome: 'Gean Moreira', premioTotal: 48420,
    },
  },
  {
    tipo: 'apolice.vence_em_15d',
    descricao: 'Uma apólice vence em 15 dias — último aviso de renovação',
    categoria: 'apolice',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app', 'email'] },
    ],
    templateEmail: 'renovacao-proxima',
    toneNotificacao: 'danger',
    payloadExemplo: {
      apoliceId: 'apl-001', apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora',
      produtoNome: 'RC Ambiental', vigenciaFim: '2026-07-09', diasRestantes: 15,
      corretorId: 'usr-001', corretorNome: 'Gean Moreira', premioTotal: 48420,
    },
  },

  // ═══════ ENDOSSOS ════════════════════════════════════════════════════════════
  {
    tipo: 'endosso.solicitado',
    descricao: 'Um endosso foi solicitado pelo corretor',
    categoria: 'endosso',
    destinatarios: [
      { role: 'backoffice', tipoResolucao: 'todos_backoffice', canais: ['in_app'] },
    ],
    toneNotificacao: 'info',
    payloadExemplo: {
      endossoId: 'end-001', endossoNumero: 'E-001', apoliceId: 'apl-001',
      apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora',
      tipoEndosso: 'Alteração de dados', corretorId: 'usr-001', corretorNome: 'Gean Moreira',
    },
  },
  {
    tipo: 'endosso.aprovado',
    descricao: 'Um endosso foi aprovado pelo backoffice',
    categoria: 'endosso',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app', 'email'] },
    ],
    templateEmail: 'endosso-aprovado',
    toneNotificacao: 'success',
    payloadExemplo: {
      endossoId: 'end-001', endossoNumero: 'E-001', apoliceId: 'apl-001',
      apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora',
      tipoEndosso: 'Alteração de dados', corretorId: 'usr-001', corretorNome: 'Gean Moreira',
    },
  },
  {
    tipo: 'endosso.recusado',
    descricao: 'Um endosso foi recusado pelo backoffice',
    categoria: 'endosso',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app'] },
    ],
    toneNotificacao: 'danger',
    payloadExemplo: {
      endossoId: 'end-001', endossoNumero: 'E-001', apoliceId: 'apl-001',
      apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora',
      tipoEndosso: 'Alteração de dados', motivo: 'Documentação incompleta',
      corretorId: 'usr-001', corretorNome: 'Gean Moreira',
    },
  },

  // ═══════ PARCELAS ════════════════════════════════════════════════════════════
  {
    tipo: 'parcela.gerada',
    descricao: 'Uma parcela foi gerada para uma apólice',
    categoria: 'parcela',
    destinatarios: [
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'parcela-gerada',
    toneNotificacao: 'info',
    payloadExemplo: {
      parcelaId: 'par-apl-001-01', apoliceId: 'apl-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      numeroParcela: 1, totalParcelas: 12, valor: 4035, vencimento: '2025-08-09', corretorId: 'usr-001',
    },
  },
  {
    tipo: 'parcela.vence_em_5d',
    descricao: 'Uma parcela vence em 5 dias — lembrete de pagamento',
    categoria: 'parcela',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app'] },
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'parcela-vencendo',
    toneNotificacao: 'warning',
    payloadExemplo: {
      parcelaId: 'par-apl-001-02', apoliceId: 'apl-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      numeroParcela: 2, valor: 4035, vencimento: '2025-09-09', diasRestantes: 5, corretorId: 'usr-001',
    },
  },
  {
    tipo: 'parcela.vencida',
    descricao: 'Uma parcela está vencida — cobrança pendente',
    categoria: 'parcela',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app'] },
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'parcela-vencida',
    toneNotificacao: 'danger',
    payloadExemplo: {
      parcelaId: 'par-apl-001-02', apoliceId: 'apl-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      numeroParcela: 2, valor: 4035, vencimento: '2025-09-09', diasAtraso: 3, corretorId: 'usr-001',
    },
  },
  {
    tipo: 'parcela.paga',
    descricao: 'Uma parcela foi confirmada como paga',
    categoria: 'parcela',
    destinatarios: [
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'parcela-paga',
    toneNotificacao: 'success',
    payloadExemplo: {
      parcelaId: 'par-apl-001-01', apoliceId: 'apl-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', numeroParcela: 1, totalParcelas: 12,
      valor: 4035, dataPagamento: '2025-08-07', corretorId: 'usr-001',
    },
  },

  // ═══════ SINISTROS ════════════════════════════════════════════════════════════
  {
    tipo: 'sinistro.aberto',
    descricao: 'Um sinistro foi registrado no sistema',
    categoria: 'sinistro',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_da_apolice', canais: ['in_app', 'email'] },
      { role: 'backoffice', tipoResolucao: 'todos_backoffice', canais: ['in_app'] },
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'sinistro-aberto',
    toneNotificacao: 'warning',
    payloadExemplo: {
      sinistroId: 'sin-001', sinistroNumero: 'SIN-2025-001', apoliceId: 'apl-001',
      apoliceNumero: '202801', seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      produto: 'RC Ambiental', tipoOcorrencia: 'Vazamento de produto químico',
      dataOcorrencia: '2025-07-10', valorEstimado: 150000,
      corretorId: 'usr-001', corretorNome: 'Gean Moreira', linkSinistro: '/sinistros/sin-001',
    },
  },
  {
    tipo: 'sinistro.documento_solicitado',
    descricao: 'O backoffice solicitou documentos para análise do sinistro',
    categoria: 'sinistro',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_do_sinistro', canais: ['in_app', 'email'] },
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'sinistro-documento-solicitado',
    toneNotificacao: 'warning',
    payloadExemplo: {
      sinistroId: 'sin-001', sinistroNumero: 'SIN-2025-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      tipoDocumento: 'Laudo Pericial', observacao: 'Laudo com firma reconhecida', corretorId: 'usr-001',
    },
  },
  {
    tipo: 'sinistro.documento_anexado',
    descricao: 'Um documento foi anexado ao sinistro pelo corretor/segurado',
    categoria: 'sinistro',
    destinatarios: [
      { role: 'backoffice', tipoResolucao: 'todos_backoffice', canais: ['in_app'] },
    ],
    toneNotificacao: 'info',
    payloadExemplo: {
      sinistroId: 'sin-001', sinistroNumero: 'SIN-2025-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      tipoDocumento: 'Laudo Pericial', corretorId: 'usr-001',
    },
  },
  {
    tipo: 'sinistro.movimentacao',
    descricao: 'O sinistro foi movimentado — mudança de status',
    categoria: 'sinistro',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_do_sinistro', canais: ['in_app'] },
    ],
    toneNotificacao: 'info',
    payloadExemplo: {
      sinistroId: 'sin-001', sinistroNumero: 'SIN-2025-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      statusAtual: 'regulacao', statusAnterior: 'aviso',
      observacao: 'Documentação recebida, iniciando regulação', corretorId: 'usr-001',
    },
  },
  {
    tipo: 'sinistro.aprovado',
    descricao: 'O sinistro foi aprovado para pagamento',
    categoria: 'sinistro',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_do_sinistro', canais: ['in_app', 'email'] },
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'sinistro-aprovado',
    toneNotificacao: 'success',
    payloadExemplo: {
      sinistroId: 'sin-001', sinistroNumero: 'SIN-2025-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      valorAprovado: 145000, corretorId: 'usr-001',
    },
  },
  {
    tipo: 'sinistro.pago',
    descricao: 'O sinistro foi pago ao segurado',
    categoria: 'sinistro',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_do_sinistro', canais: ['in_app', 'email'] },
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'sinistro-pago',
    toneNotificacao: 'success',
    payloadExemplo: {
      sinistroId: 'sin-001', sinistroNumero: 'SIN-2025-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      valorPago: 145000, dataPagamento: '2025-07-25', corretorId: 'usr-001',
    },
  },
  {
    tipo: 'sinistro.negado',
    descricao: 'O sinistro foi negado após análise',
    categoria: 'sinistro',
    destinatarios: [
      { role: 'corretor', tipoResolucao: 'corretor_do_sinistro', canais: ['in_app', 'email'] },
      { role: 'segurado_mock', tipoResolucao: 'segurado_da_apolice', canais: ['email'] },
    ],
    templateEmail: 'sinistro-negado',
    toneNotificacao: 'danger',
    payloadExemplo: {
      sinistroId: 'sin-001', sinistroNumero: 'SIN-2025-001', apoliceNumero: '202801',
      seguradoNome: 'Stang Distribuidora', seguradoId: 'seg-001',
      motivo: 'Ocorrência não coberta pela apólice — cláusula 8.2', corretorId: 'usr-001',
    },
  },

  // ═══════ SISTEMA ══════════════════════════════════════════════════════════════
  {
    tipo: 'usuario.criado',
    descricao: 'Um novo usuário foi criado na plataforma',
    categoria: 'sistema',
    destinatarios: [
      { role: 'admin', tipoResolucao: 'admin_estatico', canais: ['in_app'] },
    ],
    toneNotificacao: 'info',
    payloadExemplo: {
      usuarioId: 'usr-new-1', usuarioNome: 'João Silva', usuarioEmail: 'joao@corretora.com',
      role: 'corretor', corretoraId: 'cor-001', corretoraNome: 'Intact Corretores',
      criadoPor: 'usr-005', criadoPorNome: 'Carlos Admin',
    },
  },
  {
    tipo: 'usuario.desativado',
    descricao: 'Um usuário foi desativado na plataforma',
    categoria: 'sistema',
    destinatarios: [
      { role: 'admin', tipoResolucao: 'admin_estatico', canais: ['in_app'] },
    ],
    toneNotificacao: 'warning',
    payloadExemplo: {
      usuarioId: 'usr-002', usuarioNome: 'Priscila Amaral', usuarioEmail: 'priscila@intact.com',
      role: 'corretor', desativadoPor: 'usr-005', desativadoPorNome: 'Carlos Admin',
    },
  },
  {
    tipo: 'permissao.alterada',
    descricao: 'As permissões de um usuário foram alteradas',
    categoria: 'sistema',
    destinatarios: [
      { role: 'admin', tipoResolucao: 'admin_estatico', canais: ['in_app'] },
    ],
    toneNotificacao: 'warning',
    payloadExemplo: {
      usuarioId: 'usr-002', usuarioNome: 'Priscila Amaral',
      permissoesAntes: ['VER_COTACOES'], permissoesDepois: ['VER_COTACOES', 'EDITAR_COTACOES'],
      alteradoPor: 'usr-005', alteradoPorNome: 'Carlos Admin',
    },
  },
]

// ─── Lookup por tipo ──────────────────────────────────────────────────────────

export function getEventDefinition(tipo: EventType): EventDefinition | undefined {
  return EVENT_CATALOG.find(d => d.tipo === tipo)
}

/** Catálogo agrupado por categoria */
export function getCatalogByCategoria(): Record<string, EventDefinition[]> {
  return EVENT_CATALOG.reduce<Record<string, EventDefinition[]>>((acc, def) => {
    if (!acc[def.categoria]) acc[def.categoria] = []
    acc[def.categoria].push(def)
    return acc
  }, {})
}
