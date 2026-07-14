import React, { useState, useRef, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { useSearch } from '../../contexts/SearchContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../ToastProvider'
import { useNotificationsStore } from '../../stores/notifications.store'
import type { AppNotification, NotificationType, NotificationTone } from '../../types/Notification'
import { MOCK_USERS } from '../../mocks/users.mock'
import type { Role } from '../../types/User'

// ─── Helpers de tempo relativo ────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diffMs / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h}h`
  const d = Math.floor(h / 24)
  if (d === 1) return 'ontem'
  return `${d} dias atrás`
}

// ─── Configuração visual por tipo ─────────────────────────────────────────────

const NOTIF_TONE_STYLE: Record<NotificationTone, { color: string; bg: string }> = {
  success: { color: '#16a34a', bg: '#f0fdf4' },
  info:    { color: '#2563eb', bg: '#eff6ff' },
  warning: { color: '#d97706', bg: '#fffbeb' },
  danger:  { color: '#dc2626', bg: '#fef2f2' },
}

const NOTIF_TYPE_ICON: Partial<Record<NotificationType, 'check' | 'alert' | 'warning' | 'bell' | 'claim' | 'policy' | 'calendar' | 'users'>> = {
  cotacao_aprovada:      'check',
  cotacao_recusada:      'alert',
  cotacao_pendente_info: 'warning',
  sinistro_movimentacao: 'claim',
  sinistro_aprovado:     'check',
  sinistro_pago:         'check',
  sinistro_negado:       'alert',
  documento_solicitado:  'policy',
  parcela_vencendo:      'calendar',
  parcela_vencida:       'alert',
  renovacao_proxima:     'calendar',
  endosso_aprovado:      'check',
  apolice_emitida:       'policy',
  apolice_cancelada:     'alert',
  sistema:               'bell',
}

// ─── Dropdown de notificações ─────────────────────────────────────────────────

function NotifDropdown({
  notifs,
  onMarkRead,
  onMarkAll,
  onClose,
}: {
  notifs: AppNotification[]
  onMarkRead: (id: string) => void
  onMarkAll: () => void
  onClose: () => void
}) {
  const navigate = useNavigate()
  const unread = notifs.filter(n => !n.lida).length

  function handleClick(n: AppNotification) {
    onMarkRead(n.id)
    if (n.rotaDestino) { navigate(n.rotaDestino) }
    onClose()
  }

  return (
    <div style={{
      position: 'absolute', top: 'calc(100% + 8px)', right: 0,
      width: 380, maxHeight: 500,
      background: '#fff', borderRadius: 12,
      border: '1px solid #e5e7eb',
      boxShadow: '0 12px 40px rgba(0,0,0,0.14)',
      zIndex: 999, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* header */}
      <div style={{
        padding: '0.875rem 1rem 0.75rem',
        borderBottom: '1px solid #f3f4f6',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', display: 'flex', alignItems: 'center', gap: 8 }}>
          Notificações
          {unread > 0 && (
            <span style={{
              background: 'var(--stg-terra,#e56b3b)',
              color: '#fff', borderRadius: 999,
              padding: '1px 7px', fontSize: 11, fontWeight: 700,
            }}>
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </div>
        {unread > 0 && (
          <button
            onClick={onMarkAll}
            style={{
              border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 11, color: 'var(--stg-navy)', fontWeight: 600,
            }}
          >
            Marcar todas como lidas
          </button>
        )}
      </div>

      {/* lista */}
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {notifs.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
            <div>Nenhuma notificação</div>
          </div>
        ) : (
          notifs.slice(0, 15).map(n => {
            const tone = n.tone ?? 'info'
            const toneStyle = NOTIF_TONE_STYLE[tone]
            const iconName = NOTIF_TYPE_ICON[n.tipo] ?? 'bell'
            return (
              <div
                key={n.id}
                onClick={() => handleClick(n)}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                  padding: '0.875rem 1rem',
                  background: n.lida ? 'transparent' : '#f8faff',
                  borderBottom: '1px solid #f3f4f6',
                  cursor: 'pointer',
                  transition: 'background .1s',
                  position: 'relative',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#f1f5fb' }}
                onMouseLeave={e => { e.currentTarget.style.background = n.lida ? 'transparent' : '#f8faff' }}
              >
                {/* ponto não-lida */}
                {!n.lida && (
                  <span style={{
                    position: 'absolute', top: 12, right: 10,
                    width: 7, height: 7, borderRadius: '50%',
                    background: 'var(--stg-terra,#e56b3b)',
                    flexShrink: 0,
                  }} />
                )}

                {/* ícone */}
                <div style={{
                  width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                  background: toneStyle.bg, color: toneStyle.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon name={iconName as 'bell'} size={16} />
                </div>

                {/* texto */}
                <div style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
                  <div style={{ fontWeight: n.lida ? 400 : 600, fontSize: 13, color: '#111827', marginBottom: 2 }}>
                    {n.titulo}
                  </div>
                  <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {n.descricao}
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                    {relativeTime(n.criadaEm)}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* footer */}
      <div style={{
        padding: '0.625rem',
        borderTop: '1px solid #f3f4f6',
        textAlign: 'center',
      }}>
        <Link
          to="/notificacoes"
          onClick={onClose}
          style={{ fontSize: 12, color: 'var(--stg-navy)', fontWeight: 500, textDecoration: 'none' }}
        >
          Ver todas as notificações →
        </Link>
      </div>
    </div>
  )
}

// ─── Profile Switcher ─────────────────────────────────────────────────────────

const DEMO_PROFILES = [
  { label: 'Gean Moreira',  sublabel: 'Corretor',          role: 'corretor'   as Role, id: 'usr-001', color: '#10b981' },
  { label: 'Ana Lima',      sublabel: 'Backoffice STG',    role: 'backoffice' as Role, id: 'usr-004', color: '#f59e0b' },
  { label: 'Carlos Mendes', sublabel: 'Administrador STG', role: 'admin'      as Role, id: 'usr-005', color: '#8b5cf6' },
]

function ProfileSwitcher({ onClose }: { onClose: () => void }) {
  const { user, login } = useAuth()
  const toast   = useToast()
  const navigate = useNavigate()
  const [loading, setLoading] = useState<string | null>(null)

  async function switchTo(profile: typeof DEMO_PROFILES[number]) {
    if (profile.role === user?.role) { onClose(); return }
    const target = MOCK_USERS.find(u => u.id === profile.id)
    if (!target) return
    setLoading(profile.id)
    try {
      await login(target.email, 'demo', profile.role)
      toast.success(`Perfil alterado para ${profile.label}`, { descricao: profile.sublabel })
      navigate('/')
    } finally {
      setLoading(null)
      onClose()
    }
  }

  return (
    <div style={{
      position: 'absolute', top: 'calc(100% + 8px)', right: 0,
      width: 260, background: '#fff', borderRadius: 12,
      border: '1px solid #e5e7eb',
      boxShadow: '0 12px 40px rgba(0,0,0,0.14)',
      zIndex: 1000, overflow: 'hidden',
    }}>
      <div style={{
        padding: '0.75rem 1rem 0.5rem',
        borderBottom: '1px solid #f3f4f6',
        fontSize: 11, fontWeight: 700, color: '#9ca3af',
        textTransform: 'uppercase', letterSpacing: '0.08em',
      }}>
        Trocar de Perfil (Demo)
      </div>
      {DEMO_PROFILES.map(p => {
        const isCurrent = user?.role === p.role
        const isLoading = loading === p.id
        return (
          <button
            key={p.id}
            onClick={() => switchTo(p)}
            disabled={isLoading}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              width: '100%', padding: '0.75rem 1rem',
              background: isCurrent ? '#f8f4ff' : 'transparent',
              border: 'none', cursor: isCurrent ? 'default' : 'pointer',
              borderBottom: '1px solid #f9fafb',
              transition: 'background .1s',
              textAlign: 'left',
            }}
            onMouseEnter={e => { if (!isCurrent) e.currentTarget.style.background = '#f9fafb' }}
            onMouseLeave={e => { e.currentTarget.style.background = isCurrent ? '#f8f4ff' : 'transparent' }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: p.color + '22', color: p.color, fontWeight: 700,
              fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: isCurrent ? `2px solid ${p.color}` : '2px solid transparent',
            }}>
              {p.label.split(' ').map(w => w[0]).join('').slice(0, 2)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: isCurrent ? 700 : 500, color: '#111827' }}>
                {p.label}
              </div>
              <div style={{ fontSize: 11, color: '#6b7280' }}>{p.sublabel}</div>
            </div>
            {isCurrent && (
              <span style={{
                fontSize: 10, fontWeight: 700, color: p.color,
                background: p.color + '1a', padding: '2px 6px', borderRadius: 4,
              }}>
                Ativo
              </span>
            )}
            {isLoading && (
              <div style={{ width: 14, height: 14, border: `2px solid ${p.color}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
            )}
          </button>
        )
      })}
      <div style={{ padding: '0.5rem 1rem', fontSize: 11, color: '#9ca3af', textAlign: 'center' }}>
        Para fins de demonstração
      </div>
    </div>
  )
}

// ─── Topbar ───────────────────────────────────────────────────────────────────

export interface Crumb {
  label: string
  to?: string
}

interface TopbarProps {
  crumbs: string[] | Crumb[]
  actions?: React.ReactNode
}

function isCrumbArray(c: string[] | Crumb[]): c is Crumb[] {
  return c.length > 0 && typeof c[0] === 'object'
}

export function Topbar({ crumbs, actions }: TopbarProps) {
  const { openSearch } = useSearch()
  const { user } = useAuth()
  const navigate = useNavigate()
  const items: Crumb[] = isCrumbArray(crumbs)
    ? crumbs
    : crumbs.map(label => ({ label }))

  // Store real de notificações
  const { notifications, markAsRead, markAllAsRead } = useNotificationsStore()

  // Filtra apenas as notificações do usuário corrente
  const userNotifs = useMemo(
    () => notifications.filter(n => n.destinatarioUserId === user?.id)
      .sort((a, b) => new Date(b.criadaEm).getTime() - new Date(a.criadaEm).getTime()),
    [notifications, user?.id],
  )
  const unread = userNotifs.filter(n => !n.lida).length

  const [bellOpen, setBellOpen]       = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [acaoOpen, setAcaoOpen]       = useState(false)
  const bellRef    = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const acaoRef    = useRef<HTMLDivElement>(null)

  // fecha dropdowns ao clicar fora
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (bellOpen && bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false)
      }
      if (profileOpen && profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
      if (acaoOpen && acaoRef.current && !acaoRef.current.contains(e.target as Node)) {
        setAcaoOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [bellOpen, profileOpen, acaoOpen])

  return (
    <div className="topbar">
      <div className="topbar__crumb">
        {items.map((c, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="topbar__crumb-sep">/</span>}
            {c.to ? (
              <Link to={c.to} className="topbar__crumb-link">{c.label}</Link>
            ) : (
              <span className={i === items.length - 1 ? 'topbar__crumb-current' : ''}>{c.label}</span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="topbar__actions">
        {actions}

        {/* Ação rápida — dropdown */}
        <div ref={acaoRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setAcaoOpen(o => !o)}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '0 10px', height: 32, borderRadius: 8,
              background: acaoOpen ? 'var(--stg-navy)' : 'var(--stg-navy)',
              color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
            }}
          >
            <span style={{ fontSize: 14 }}>+</span> Ação rápida
          </button>
          {acaoOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0,
              width: 220, background: '#fff', borderRadius: 12,
              border: '1px solid #e5e7eb',
              boxShadow: '0 12px 40px rgba(0,0,0,0.14)',
              zIndex: 1000, overflow: 'hidden',
            }}>
              {[
                { label: 'Nova cotação',   path: '/cotacoes/nova', icon: '📋' },
                { label: 'Simular',        path: '/simulador',    icon: '⚡' },
                { label: 'Novo segurado',  path: '/segurados/novo', icon: '👤' },
                { label: 'Nova apólice',   path: '/apolices',     icon: '📄', roles: ['backoffice', 'admin'] },
              ].filter(a => !a.roles || a.roles.includes(user?.role ?? '')).map(a => (
                <button
                  key={a.path}
                  onClick={() => { navigate(a.path); setAcaoOpen(false) }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    width: '100%', padding: '0.75rem 1rem',
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    borderBottom: '1px solid #f9fafb', textAlign: 'left', fontSize: 13,
                    color: '#111827',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                >
                  <span style={{ fontSize: 16 }}>{a.icon}</span>
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Botão de busca global — Cmd+K */}
        <button
          className="topbar__icon-btn"
          onClick={openSearch}
          title="Busca global (Cmd+K / Ctrl+K)"
          style={{ position: 'relative' }}
        >
          <Icon name="search" size={16} />
          <kbd style={{
            position: 'absolute', right: -38, top: '50%', transform: 'translateY(-50%)',
            fontSize: 9, background: '#f3f4f6', border: '1px solid #e5e7eb',
            borderRadius: 4, padding: '1px 4px', color: '#9ca3af',
            fontFamily: 'monospace', pointerEvents: 'none',
          }}>
            ⌘K
          </kbd>
        </button>

        {/* Bell com dropdown real */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            className="topbar__icon-btn"
            onClick={() => setBellOpen(o => !o)}
            title="Notificações"
            style={{ position: 'relative' }}
            aria-label={`${unread} notificações não lidas`}
          >
            <Icon name="bell" size={16} />
            {unread > 0 && (
              <span
                className="topbar__notif-dot"
                style={{ ...(unread > 1 ? {
                  width: 16, height: 16, fontSize: 9, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff',
                } : {}) }}
              >
                {unread > 1 ? (unread > 99 ? '99+' : unread) : ''}
              </span>
            )}
          </button>

          {bellOpen && (
            <NotifDropdown
              notifs={userNotifs}
              onMarkRead={markAsRead}
              onMarkAll={() => markAllAsRead(user?.id)}
              onClose={() => setBellOpen(false)}
            />
          )}
        </div>

        {/* Profile switcher */}
        <div ref={profileRef} style={{ position: 'relative' }}>
          <button
            className="topbar__icon-btn"
            onClick={() => setProfileOpen(o => !o)}
            title={`Perfil: ${user?.name} (${user?.role})`}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '0 8px', height: 32, borderRadius: 8,
              background: profileOpen ? '#f3f4f6' : 'transparent',
            }}
          >
            <div style={{
              width: 24, height: 24, borderRadius: '50%',
              background: user?.role === 'admin' ? '#8b5cf6' : user?.role === 'backoffice' ? '#f59e0b' : '#10b981',
              color: '#fff', fontSize: 10, fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {user?.initials || '?'}
            </div>
            <span style={{ fontSize: 12, fontWeight: 500, color: '#374151', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name?.split(' ')[0] ?? '—'}
            </span>
            <Icon name="chevronDown" size={12} />
          </button>

          {profileOpen && (
            <ProfileSwitcher onClose={() => setProfileOpen(false)} />
          )}
        </div>
      </div>
    </div>
  )
}
