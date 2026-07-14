import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { useAuth } from '../../contexts/AuthContext'
import { useCotacoes } from '../../hooks/queries/useCotacoes'
import { useSinistros } from '../../hooks/queries/useSinistros'
import { useWizardStore } from '../../stores/wizard.store'

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface NavItem {
  path: string
  label: string
  icon: Parameters<typeof Icon>[0]['name']
  badge?: string | number
  badgeColor?: string
}

// ─── Item de nav ──────────────────────────────────────────────────────────────

function SidebarItem({ item, isActive }: { item: NavItem; isActive: boolean }) {
  const navigate = useNavigate()
  const badge = item.badge !== undefined && item.badge !== 0 ? String(item.badge) : undefined
  return (
    <div
      className={`sidebar__item ${isActive ? 'is-active' : ''}`}
      onClick={() => navigate(item.path)}
    >
      <Icon name={item.icon} size={16} />
      <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {item.label}
      </span>
      {badge && (
        <span
          className="sidebar__item-badge"
          style={item.badgeColor ? { background: item.badgeColor + '33', color: item.badgeColor } : undefined}
        >
          {badge}
        </span>
      )}
    </div>
  )
}

function SidebarSection({ title, color, items, active }: {
  title: string
  color?: string
  items: NavItem[]
  active: (p: string) => boolean
}) {
  if (items.length === 0) return null
  return (
    <div className="sidebar__section">
      <div className="sidebar__section-title" style={color ? { color } : undefined}>
        {title}
      </div>
      {items.map(item => (
        <SidebarItem key={item.path} item={item} isActive={active(item.path)} />
      ))}
    </div>
  )
}

// ─── Sidebar principal ────────────────────────────────────────────────────────

export function Sidebar() {
  const { user, logout, hasRole, can } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const active = (p: string) => location.pathname === p || location.pathname.startsWith(p + '/')

  // Contadores dinâmicos para badges
  const { data: cotacoesSubscricao } = useCotacoes({ status: 'em_subscricao' })
  const { data: sinistrosAbertos   } = useSinistros({ status: 'aviso' })
  const qtySubscricao = cotacoesSubscricao?.length ?? 0
  const qtySinistros  = sinistrosAbertos?.length    ?? 0

  const isAdmin      = hasRole('admin')
  const isBackoffice = hasRole('backoffice')
  const isCorretor   = hasRole('corretor')

  // Draft badge no item Cotações
  const hasDraftActive = useWizardStore(s => s.hasDraft())

  const roleLabel =
    isCorretor   ? 'Corretor' :
    isBackoffice ? 'Backoffice STG' : 'Administrador STG'

  // ── OPERAÇÃO (todos) ─────────────────────────────────────────────────────────
  const operacao: NavItem[] = [
    { path: '/',              label: 'Dashboard',   icon: 'dashboard' },
    { path: '/cotacoes',      label: 'Cotações',    icon: 'quote', badge: hasDraftActive ? '●' : undefined, badgeColor: hasDraftActive ? '#f59e0b' : undefined },
    { path: '/apolices',      label: 'Apólices',    icon: 'policy' },
    { path: '/endossos',      label: 'Endossos',    icon: 'endorsement' },
    { path: '/renovacoes',    label: 'Renovações',  icon: 'renewal', badge: 7, badgeColor: '#EF4444' },
    { path: '/simulador',     label: 'Simulador',   icon: 'sparkle' },
    { path: '/materiais',     label: 'Materiais',   icon: 'file' },
    { path: '/relatorios',    label: 'Relatórios',  icon: 'file' },
  ]

  // ── SINISTROS ────────────────────────────────────────────────────────────────
  const sinistrosItems: NavItem[] = [
    { path: '/sinistros', label: 'Meus sinistros', icon: 'claim' },
  ]
  if (hasRole('backoffice', 'admin')) {
    sinistrosItems.push({
      path: '/gestao/sinistros',
      label: 'Fila de regulação',
      icon: 'alert',
      badge: qtySinistros > 0 ? qtySinistros : undefined,
      badgeColor: '#EF4444',
    })
  }

  // ── PRODUTOS (ramos comercializados — visível para todos) ────────────────────
  // Corretor: vê produtos disponíveis para vender
  // Backoffice/Admin: vê cartela completa de ramos
  const produtos: NavItem[] = [
    { path: '/cotacoes/nova?ramo=ambiental',     label: 'RC Ambiental',       icon: 'shield' },
    { path: '/cotacoes/nova?ramo=transportes',   label: 'Transportes',        icon: 'file' },
    { path: '/cotacoes/nova?ramo=riscos',        label: 'Riscos Ambientais',  icon: 'alert' },
    { path: '/cotacoes/nova?ramo=vida',          label: 'Vida em Grupo',      icon: 'users' },
  ]

  // ── FINANCEIRO (todos) ───────────────────────────────────────────────────────
  const financeiro: NavItem[] = [
    { path: '/financeiro/comissoes', label: 'Comissões', icon: 'commission' },
    { path: '/financeiro/boletos',   label: 'Boletos',   icon: 'invoice', badge: 12, badgeColor: '#EF4444' },
    { path: '/financeiro/extrato',   label: 'Extrato',   icon: 'money' },
  ]

  // ── CLIENTES (todos) ─────────────────────────────────────────────────────────
  const clientes: NavItem[] = [
    { path: '/segurados', label: 'Segurados', icon: 'shield' },
  ]

  // ── GESTÃO (backoffice + admin) — cor âmbar para distinguir ─────────────────
  const gestao: NavItem[] = []
  if (can('subscricao.ver_fila')) {
    gestao.push({
      path: '/gestao/subscricao',
      label: 'Fila de subscrição',
      icon: 'file',
      badge: qtySubscricao > 0 ? qtySubscricao : undefined,
      badgeColor: '#D97706',
    })
  }
  if (can('corretora.visualizar')) {
    gestao.push({ path: '/gestao/corretoras', label: 'Corretoras', icon: 'building' })
  }
  if (hasRole('backoffice', 'admin')) {
    gestao.push({ path: '/gestao/sla',     label: 'Central de SLA',    icon: 'clock' })
    gestao.push({ path: '/gestao/alertas', label: 'Alertas Anti-Fraude', icon: 'alert' })
    gestao.push({ path: '/gestao/minhas-decisoes', label: 'Minhas Decisões', icon: 'verified' })
  }

  // ── ADMINISTRAÇÃO (admin exclusivo) — cor violeta ────────────────────────────
  // Separado de GESTÃO para deixar claro que admin ≠ backoffice
  const administracao: NavItem[] = []
  if (isAdmin) {
    if (can('usuario.gerenciar')) {
      administracao.push({ path: '/admin/usuarios', label: 'Usuários',  icon: 'users' })
    }
    if (can('produto.gerenciar')) {
      administracao.push({ path: '/admin/produtos', label: 'Prod. & Ramos', icon: 'package' })
    }
    if (can('regra.configurar')) {
      administracao.push({ path: '/admin/regras',   label: 'Regras',    icon: 'settings' })
    }
    if (can('auditoria.ver')) {
      administracao.push({ path: '/admin/auditoria', label: 'Auditoria', icon: 'shield' })
    }
    administracao.push({ path: '/admin/outbox', label: 'Outbox de e-mails', icon: 'mail' })
    administracao.push({ path: '/admin/eventos-catalogo', label: 'Catálogo de Eventos', icon: 'sparkle' })
    administracao.push({ path: '/admin/agendamentos', label: 'Agendamentos', icon: 'clock' })
  }

  return (
    <aside className="sidebar">
      {/* Logo — fixo no topo, não rola */}
      <div className="sidebar__brand">
        <img src="/assets/logo-stg-white.png" alt="STG Seguros" />
      </div>

      {/* ── Área de nav com scroll ─────────────────────────────────────────── */}
      <div className="sidebar__nav-body">

        {/* ── OPERAÇÃO ────────────────────────────────────────────────────── */}
        <SidebarSection title="Operação" items={operacao} active={active} />

        {/* ── SINISTROS ───────────────────────────────────────────────────── */}
        <SidebarSection title="Sinistros" items={sinistrosItems} active={active} />

        {/* ── PRODUTOS — ramos disponíveis ─────────────────────────────────── */}
        <SidebarSection title="Produtos" items={produtos} active={active} />

        {/* ── FINANCEIRO ──────────────────────────────────────────────────── */}
        <SidebarSection title="Financeiro" items={financeiro} active={active} />

        {/* ── CLIENTES ────────────────────────────────────────────────────── */}
        <SidebarSection title="Clientes" items={clientes} active={active} />

        {/* ── GESTÃO (backoffice + admin) ──────────────────────────────────── */}
        <SidebarSection
          title="Gestão"
          color="#F59E0B"
          items={gestao}
          active={active}
        />

        {/* ── ADMINISTRAÇÃO (admin exclusivo) ──────────────────────────────── */}
        <SidebarSection
          title="Administração"
          color="#A78BFA"
          items={administracao}
          active={active}
        />

        {/* Config — sempre visível (dentro do scroll) */}
        <div className="sidebar__section" style={{ borderBottom: 'none' }}>
          <div
            className={`sidebar__item ${active('/config') ? 'is-active' : ''}`}
            onClick={() => navigate('/config/perfil')}
          >
            <Icon name="settings" size={16} />
            <span>Configurações</span>
          </div>
          {/* Perfil / notificações */}
          <div
            className={`sidebar__item ${active('/perfil/notificacoes') ? 'is-active' : ''}`}
            onClick={() => navigate('/perfil/notificacoes')}
          >
            <Icon name="bell" size={16} />
            <span>Notificações</span>
          </div>
        </div>

      </div>{/* fim sidebar__nav-body */}

      {/* User footer — fixo no fundo, não rola */}
      <div className="sidebar__user">
        <div className="sidebar__avatar">{user?.initials || '??'}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="sidebar__user-name">{user?.name || '—'}</div>
          <div className="sidebar__user-role">{roleLabel}</div>
        </div>
        <button
          onClick={logout}
          title="Sair"
          style={{ background: 'none', border: 0, color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px', display: 'grid', placeItems: 'center' }}
        >
          <Icon name="logout" size={14} />
        </button>
      </div>
    </aside>
  )
}
