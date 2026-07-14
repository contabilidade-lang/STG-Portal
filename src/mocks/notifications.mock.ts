import type { AppNotification, NotificationType } from '../types/Notification'

// ─── Seed de notificações por role ───────────────────────────────────────────

function ago(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString()
}

// Corretor (usr-001 Gean Moreira)
const NOTIFS_CORRETOR: Omit<AppNotification, 'id'>[] = [
  {
    tipo: 'cotacao_aprovada',
    titulo: 'Cotação COT-9821 aprovada',
    descricao: 'Sua cotação foi aprovada pelo backoffice. Prêmio final: R$ 45.200.',
    rotaDestino: '/cotacoes',
    criadaEm: ago(120),
    lida: false,
    destinatarioUserId: 'usr-001',
    tone: 'success',
  },
  {
    tipo: 'documento_solicitado',
    titulo: 'Backoffice solicitou complemento',
    descricao: 'Laudo IML solicitado para o sinistro SN-4210. Prazo: 5 dias úteis.',
    rotaDestino: '/sinistros/sin-003',
    criadaEm: ago(240),
    lida: false,
    destinatarioUserId: 'usr-001',
    tone: 'warning',
  },
  {
    tipo: 'parcela_vencendo',
    titulo: 'Parcela vence em 3 dias',
    descricao: 'Parcela 03/12 da apólice AP-2025-4210 (Stang Log) vence em 15/07/2025.',
    rotaDestino: '/apolices/apl-001',
    criadaEm: ago(1440),
    lida: false,
    destinatarioUserId: 'usr-001',
    tone: 'warning',
  },
  {
    tipo: 'renovacao_proxima',
    titulo: 'Renovação disponível — AP-2025-3987',
    descricao: 'A apólice de Transportes da Rodo BR Logística vence em 30 dias. Inicie a renovação.',
    rotaDestino: '/renovacoes',
    criadaEm: ago(2880),
    lida: false,
    destinatarioUserId: 'usr-001',
    tone: 'info',
  },
  {
    tipo: 'sistema',
    titulo: 'Comissão de R$ 1.240 liberada',
    descricao: 'Sua comissão referente ao mês de junho foi creditada. Acesse Financeiro > Comissões.',
    rotaDestino: '/financeiro/comissoes',
    criadaEm: ago(4320),
    lida: true,
    destinatarioUserId: 'usr-001',
    tone: 'success',
  },
  {
    tipo: 'apolice_emitida',
    titulo: 'Apólice 202808 emitida',
    descricao: 'Pan American Foods — RC Ambiental. Vigência: 10/07/2025 a 10/07/2026.',
    rotaDestino: '/apolices/apl-008',
    criadaEm: ago(5760),
    lida: true,
    destinatarioUserId: 'usr-001',
    tone: 'success',
  },
]

// Backoffice (usr-004 Ana Lima)
const NOTIFS_BACKOFFICE: Omit<AppNotification, 'id'>[] = [
  {
    tipo: 'cotacao_pendente_info',
    titulo: '5 cotações aguardam subscrição há 3+ dias',
    descricao: 'As cotações COT-9820, 9821, 9822, 9823, 9824 precisam de análise urgente.',
    rotaDestino: '/gestao/subscricao',
    criadaEm: ago(60),
    lida: false,
    destinatarioUserId: 'usr-004',
    tone: 'warning',
  },
  {
    tipo: 'sinistro_movimentacao',
    titulo: 'Sinistro SN-4210 — novo documento',
    descricao: 'Corretor Gean Moreira anexou Laudo Pericial atualizado. Aguarda revisão.',
    rotaDestino: '/sinistros/sin-003',
    criadaEm: ago(180),
    lida: false,
    destinatarioUserId: 'usr-004',
    tone: 'info',
  },
  {
    tipo: 'sinistro_movimentacao',
    titulo: 'Corretor anexou BO — Sinistro SN-4211',
    descricao: 'Ricardo Fontes (Log Brasil) anexou Boletim de Ocorrência. Regulação pode prosseguir.',
    rotaDestino: '/gestao/sinistros',
    criadaEm: ago(360),
    lida: false,
    destinatarioUserId: 'usr-004',
    tone: 'info',
  },
  {
    tipo: 'cotacao_pendente_info',
    titulo: 'Nova cotação na fila — Trans Sul Carga Perigosa',
    descricao: 'Cotação COT-9825 enviada por Gean Moreira. Prêmio estimado: R$ 88.000.',
    rotaDestino: '/gestao/subscricao',
    criadaEm: ago(720),
    lida: true,
    destinatarioUserId: 'usr-004',
    tone: 'info',
  },
  {
    tipo: 'parcela_vencida',
    titulo: 'Parcela vencida — apólice AP-2025-3987',
    descricao: 'Rodo BR Logística — parcela 05/12 venceu ontem. Contatar cliente.',
    rotaDestino: '/apolices/apl-002',
    criadaEm: ago(2880),
    lida: true,
    destinatarioUserId: 'usr-004',
    tone: 'danger',
  },
]

// Admin (usr-005 Carlos Mendes)
const NOTIFS_ADMIN: Omit<AppNotification, 'id'>[] = [
  {
    tipo: 'sistema',
    titulo: '3 novas regras de subscrição criadas hoje',
    descricao: 'Regras de agravo e recusa automática foram configuradas. Revisar antes de ativar.',
    rotaDestino: '/admin/regras',
    criadaEm: ago(90),
    lida: false,
    destinatarioUserId: 'usr-005',
    tone: 'info',
  },
  {
    tipo: 'sistema',
    titulo: 'Auditoria: 5 alterações de permissão',
    descricao: 'Nas últimas 24h, 5 usuários tiveram permissões alteradas. Verifique o log.',
    rotaDestino: '/admin/auditoria',
    criadaEm: ago(300),
    lida: false,
    destinatarioUserId: 'usr-005',
    tone: 'warning',
  },
  {
    tipo: 'sistema',
    titulo: 'Novo usuário aguarda ativação',
    descricao: 'Fernanda Costa (corretor — Intact Seguros) foi criada mas ainda não ativou a conta.',
    rotaDestino: '/admin/usuarios',
    criadaEm: ago(600),
    lida: false,
    destinatarioUserId: 'usr-005',
    tone: 'info',
  },
  {
    tipo: 'cotacao_aprovada',
    titulo: 'Volume: 12 cotações aprovadas esta semana',
    descricao: 'Acima da meta semanal (10). Relatório disponível em Gestão > Relatórios.',
    rotaDestino: '/gestao/relatorios',
    criadaEm: ago(1440),
    lida: false,
    destinatarioUserId: 'usr-005',
    tone: 'success',
  },
  {
    tipo: 'apolice_cancelada',
    titulo: 'Apólice cancelada — Apex Seguros',
    descricao: 'Apólice AP-2025-9001 cancelada por inadimplência. Regularização necessária.',
    rotaDestino: '/apolices',
    criadaEm: ago(2160),
    lida: true,
    destinatarioUserId: 'usr-005',
    tone: 'danger',
  },
  {
    tipo: 'sistema',
    titulo: 'Backup mensal concluído',
    descricao: 'Backup automático de julho/2025 finalizado com sucesso. 2.3GB arquivados.',
    rotaDestino: '/admin/auditoria',
    criadaEm: ago(4320),
    lida: true,
    destinatarioUserId: 'usr-005',
    tone: 'success',
  },
]

// ─── Seed por userId ──────────────────────────────────────────────────────────

let _seq = 0
function makeId() { return `notif-seed-${++_seq}` }

export const NOTIFICATIONS_SEED: Record<string, AppNotification[]> = {
  'usr-001': NOTIFS_CORRETOR.map(n => ({ ...n, id: makeId() })),
  'usr-004': NOTIFS_BACKOFFICE.map(n => ({ ...n, id: makeId() })),
  'usr-005': NOTIFS_ADMIN.map(n => ({ ...n, id: makeId() })),
}

/** Retorna as notificações seed para um userId */
export function getSeedNotifications(userId: string): AppNotification[] {
  return NOTIFICATIONS_SEED[userId] ?? []
}
