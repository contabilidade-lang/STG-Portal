// ─── Configuração de breadcrumbs por rota ─────────────────────────────────────
//
// Usado pelos componentes de página que querem breadcrumbs pré-configurados.
// Para rotas dinâmicas (com :id), usar diretamente no componente com o valor real.

export interface BreadcrumbItem {
  label: string
  to?: string
}

/** Mapa estático de path → trilha de breadcrumbs */
export const BREADCRUMB_CONFIG: Record<string, BreadcrumbItem[]> = {
  // ── Dashboard ─────────────────────────────────────────────────────────────
  '/':           [{ label: 'Dashboard' }],
  '/dashboard':  [{ label: 'Dashboard' }],

  // ── Cotações ──────────────────────────────────────────────────────────────
  '/cotacoes':         [{ label: 'Cotações' }],
  '/cotacoes/nova':    [{ label: 'Cotações', to: '/cotacoes' }, { label: 'Nova cotação' }],

  // ── Apólices ──────────────────────────────────────────────────────────────
  '/apolices':         [{ label: 'Apólices' }],

  // ── Sinistros ─────────────────────────────────────────────────────────────
  '/sinistros':        [{ label: 'Sinistros' }],

  // ── Segurados ─────────────────────────────────────────────────────────────
  '/segurados':        [{ label: 'Segurados' }],
  '/segurados/novo':   [{ label: 'Segurados', to: '/segurados' }, { label: 'Novo segurado' }],

  // ── Endossos / Renovações ─────────────────────────────────────────────────
  '/endossos':         [{ label: 'Endossos' }],
  '/renovacoes':       [{ label: 'Renovações' }],

  // ── Financeiro ────────────────────────────────────────────────────────────
  '/financeiro/comissoes': [{ label: 'Financeiro', to: '/financeiro/comissoes' }, { label: 'Comissões' }],
  '/financeiro/boletos':   [{ label: 'Financeiro', to: '/financeiro/comissoes' }, { label: 'Boletos' }],
  '/financeiro/extrato':   [{ label: 'Financeiro', to: '/financeiro/comissoes' }, { label: 'Extrato' }],
  '/financeiro/relatorios':[{ label: 'Financeiro', to: '/financeiro/comissoes' }, { label: 'Relatórios' }],

  // ── Configurações ─────────────────────────────────────────────────────────
  '/config/perfil':        [{ label: 'Configurações' }, { label: 'Perfil' }],
  '/config/usuarios':      [{ label: 'Configurações' }, { label: 'Usuários' }],
  '/config/comissionamento':[{ label: 'Configurações' }, { label: 'Comissionamento' }],

  // ── GESTÃO (backoffice / admin) ───────────────────────────────────────────
  '/gestao/subscricao':    [{ label: 'Gestão' }, { label: 'Fila de subscrição' }],
  '/gestao/sinistros':     [{ label: 'Gestão' }, { label: 'Fila de regulação' }],
  '/gestao/corretoras':    [{ label: 'Gestão' }, { label: 'Corretoras' }],
  '/gestao/relatorios':    [{ label: 'Gestão' }, { label: 'Relatórios operacionais' }],
  '/gestao/sla':           [{ label: 'Gestão' }, { label: 'SLA & Prazo' }],
  '/gestao/alertas':       [{ label: 'Gestão' }, { label: 'Alertas' }],

  // ── ADMINISTRAÇÃO (admin) ─────────────────────────────────────────────────
  '/admin/usuarios':   [{ label: 'Administração' }, { label: 'Usuários' }],
  '/admin/produtos':   [{ label: 'Administração' }, { label: 'Produtos' }],
  '/admin/regras':     [{ label: 'Administração' }, { label: 'Regras de subscrição' }],
  '/admin/auditoria':  [{ label: 'Administração' }, { label: 'Auditoria' }],

  // ── Notificações ──────────────────────────────────────────────────────────
  '/notificacoes':     [{ label: 'Notificações' }],

  // ── Erros ─────────────────────────────────────────────────────────────────
  '/403':              [{ label: 'Acesso negado' }],
}

/**
 * Resolve a trilha de breadcrumbs para um pathname.
 * Suporta rotas dinâmicas: '/gestao/subscricao/COT-9821' → usa '/gestao/subscricao' como base.
 */
export function resolveBreadcrumbs(pathname: string): BreadcrumbItem[] {
  // Exact match
  if (BREADCRUMB_CONFIG[pathname]) return BREADCRUMB_CONFIG[pathname]

  // Tenta match parcial (remove último segmento)
  const parts = pathname.split('/').filter(Boolean)
  while (parts.length > 0) {
    parts.pop()
    const basePath = '/' + parts.join('/')
    if (BREADCRUMB_CONFIG[basePath]) {
      // Adiciona o segmento final como label
      const lastSegment = pathname.split('/').filter(Boolean).pop() ?? ''
      return [
        ...BREADCRUMB_CONFIG[basePath],
        { label: lastSegment },
      ]
    }
  }

  return [{ label: 'Página' }]
}
