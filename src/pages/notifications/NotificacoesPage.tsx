import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { useAuth } from '../../contexts/AuthContext'
import { useNotificationsStore } from '../../stores/notifications.store'
import type { AppNotification, NotificationType, NotificationTone } from '../../types/Notification'
import { Icon } from '../../components/ui/Icon'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diffMs / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h}h`
  const d = Math.floor(h / 24)
  if (d === 1) return 'ontem'
  if (d < 7) return `há ${d} dias`
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

const TONE_STYLE: Record<NotificationTone, { color: string; bg: string; border: string }> = {
  success: { color: '#16a34a', bg: '#f0fdf4', border: '#86efac' },
  info:    { color: '#2563eb', bg: '#eff6ff', border: '#93c5fd' },
  warning: { color: '#d97706', bg: '#fffbeb', border: '#fcd34d' },
  danger:  { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
}

const TYPE_ICON: Partial<Record<NotificationType, string>> = {
  cotacao_aprovada:      '✅',
  cotacao_recusada:      '❌',
  cotacao_pendente_info: '⚠️',
  sinistro_movimentacao: '🔄',
  sinistro_aprovado:     '✅',
  sinistro_pago:         '💰',
  sinistro_negado:       '❌',
  documento_solicitado:  '📄',
  parcela_vencendo:      '⏰',
  parcela_vencida:       '🚨',
  renovacao_proxima:     '🔃',
  endosso_aprovado:      '✅',
  apolice_emitida:       '📋',
  apolice_cancelada:     '🚫',
  sistema:               '🔔',
}

const TYPE_LABEL: Partial<Record<NotificationType, string>> = {
  cotacao_aprovada:      'Cotação aprovada',
  cotacao_recusada:      'Cotação recusada',
  cotacao_pendente_info: 'Complemento solicitado',
  sinistro_movimentacao: 'Movimentação sinistro',
  sinistro_aprovado:     'Sinistro aprovado',
  sinistro_pago:         'Sinistro pago',
  sinistro_negado:       'Sinistro negado',
  documento_solicitado:  'Documento solicitado',
  parcela_vencendo:      'Parcela vencendo',
  parcela_vencida:       'Parcela vencida',
  renovacao_proxima:     'Renovação próxima',
  endosso_aprovado:      'Endosso aprovado',
  apolice_emitida:       'Apólice emitida',
  apolice_cancelada:     'Apólice cancelada',
  sistema:               'Sistema',
}

const PAGE_SIZE = 20

// ─── Componente principal ─────────────────────────────────────────────────────

export default function NotificacoesPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    markSelectedAsRead,
    deleteNotification,
    deleteSelected,
  } = useNotificationsStore()

  // Filtros
  const [filterLida, setFilterLida] = useState<'todas' | 'nao_lidas'>('todas')
  const [filterTipo, setFilterTipo] = useState<string>('todos')
  const [page, setPage] = useState(1)

  // Seleção (bulk)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  // Notificações do usuário
  const userNotifs = useMemo(
    () => notifications
      .filter(n => n.destinatarioUserId === user?.id)
      .sort((a, b) => new Date(b.criadaEm).getTime() - new Date(a.criadaEm).getTime()),
    [notifications, user?.id],
  )

  // Tipos únicos para o filtro
  const tiposUnicos = useMemo(() => {
    const tipos = new Set(userNotifs.map(n => n.tipo))
    return Array.from(tipos)
  }, [userNotifs])

  // Filtragem
  const filtered = useMemo(() => {
    return userNotifs.filter(n => {
      if (filterLida === 'nao_lidas' && n.lida) return false
      if (filterTipo !== 'todos' && n.tipo !== filterTipo) return false
      return true
    })
  }, [userNotifs, filterLida, filterTipo])

  // Paginação
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginado = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const unreadCount = userNotifs.filter(n => !n.lida).length

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleSelectAll() {
    if (selected.size === paginado.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(paginado.map(n => n.id)))
    }
  }

  function handleClick(n: AppNotification) {
    markAsRead(n.id)
    if (n.rotaDestino) navigate(n.rotaDestino)
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--stg-bg)' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Topbar crumbs={[{ label: 'Notificações' }]} />

        <main style={{ flex: 1, overflowY: 'auto', padding: '24px 32px' }}>

          {/* Cabeçalho */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                Central de Notificações
              </h1>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
                {userNotifs.length} notificações · {unreadCount} não lidas
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllAsRead(user?.id)}
                className="btn btn--outline"
                style={{ fontSize: 13 }}
              >
                Marcar todas como lidas
              </button>
            )}
          </div>

          {/* Filtros */}
          <div style={{
            display: 'flex', gap: 12, marginBottom: 20,
            padding: '14px 16px',
            background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb',
            flexWrap: 'wrap', alignItems: 'center',
          }}>
            {/* Filtro lida */}
            <div style={{ display: 'flex', gap: 4 }}>
              {(['todas', 'nao_lidas'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => { setFilterLida(f); setPage(1) }}
                  style={{
                    padding: '5px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                    border: '1px solid',
                    borderColor: filterLida === f ? 'var(--stg-navy)' : '#e5e7eb',
                    background: filterLida === f ? 'var(--stg-navy)' : '#fff',
                    color: filterLida === f ? '#fff' : '#374151',
                    cursor: 'pointer',
                  }}
                >
                  {f === 'todas' ? 'Todas' : 'Não lidas'}
                  {f === 'nao_lidas' && unreadCount > 0 && (
                    <span style={{ marginLeft: 6, background: '#e56b3b', color: '#fff', borderRadius: 999, padding: '0 5px', fontSize: 10 }}>
                      {unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Filtro por tipo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>Tipo:</span>
              <select
                value={filterTipo}
                onChange={e => { setFilterTipo(e.target.value); setPage(1) }}
                style={{
                  fontSize: 12, padding: '5px 28px 5px 10px', borderRadius: 6,
                  border: '1px solid #e5e7eb', background: '#fff', color: '#374151', cursor: 'pointer',
                  appearance: 'none',
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center',
                }}
              >
                <option value="todos">Todos os tipos</option>
                {tiposUnicos.map(t => (
                  <option key={t} value={t}>{TYPE_LABEL[t as NotificationType] ?? t}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: 1 }} />

            {/* Resultados */}
            <span style={{ fontSize: 12, color: '#9ca3af' }}>
              {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Bulk actions */}
          {selected.size > 0 && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12,
              padding: '10px 16px', background: '#eff6ff', borderRadius: 8, border: '1px solid #93c5fd',
            }}>
              <span style={{ fontSize: 13, color: '#1e40af', fontWeight: 600 }}>
                {selected.size} selecionada{selected.size !== 1 ? 's' : ''}
              </span>
              <button
                onClick={() => { markSelectedAsRead(Array.from(selected)); setSelected(new Set()) }}
                style={{ fontSize: 12, padding: '4px 12px', borderRadius: 6, border: '1px solid #2563eb', background: '#2563eb', color: '#fff', cursor: 'pointer', fontWeight: 600 }}
              >
                Marcar como lidas
              </button>
              <button
                onClick={() => { deleteSelected(Array.from(selected)); setSelected(new Set()) }}
                style={{ fontSize: 12, padding: '4px 12px', borderRadius: 6, border: '1px solid #fca5a5', background: '#fef2f2', color: '#dc2626', cursor: 'pointer', fontWeight: 600 }}
              >
                Excluir selecionadas
              </button>
              <button
                onClick={() => setSelected(new Set())}
                style={{ fontSize: 12, padding: '4px 10px', borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', color: '#6b7280', cursor: 'pointer' }}
              >
                Cancelar
              </button>
            </div>
          )}

          {/* Lista */}
          {paginado.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '60px 20px',
              background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
            }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#374151', marginBottom: 6 }}>
                Nenhuma notificação encontrada
              </div>
              <div style={{ fontSize: 13, color: '#9ca3af' }}>
                {filterLida === 'nao_lidas' ? 'Você está em dia! Todas as notificações foram lidas.' : 'Tente ajustar os filtros.'}
              </div>
            </div>
          ) : (
            <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
              {/* Header da tabela */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 16px', borderBottom: '1px solid #f3f4f6',
                background: '#f9fafb',
              }}>
                <input
                  type="checkbox"
                  checked={selected.size > 0 && selected.size === paginado.length}
                  onChange={toggleSelectAll}
                  style={{ cursor: 'pointer' }}
                />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  Notificação
                </span>
              </div>

              {paginado.map((n, idx) => {
                const tone = n.tone ?? 'info'
                const toneStyle = TONE_STYLE[tone]
                const icon = TYPE_ICON[n.tipo] ?? '🔔'
                const isSelected = selected.has(n.id)

                return (
                  <div
                    key={n.id}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 12,
                      padding: '14px 16px',
                      borderBottom: idx < paginado.length - 1 ? '1px solid #f3f4f6' : 'none',
                      background: isSelected ? '#eff6ff' : n.lida ? '#fff' : '#f8faff',
                      transition: 'background .1s',
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f9fafb' }}
                    onMouseLeave={e => { e.currentTarget.style.background = isSelected ? '#eff6ff' : n.lida ? '#fff' : '#f8faff' }}
                  >
                    {/* Checkbox */}
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(n.id)}
                      style={{ cursor: 'pointer', marginTop: 2, flexShrink: 0 }}
                      onClick={e => e.stopPropagation()}
                    />

                    {/* Ícone + cor tone */}
                    <div style={{
                      width: 38, height: 38, borderRadius: 8, flexShrink: 0,
                      background: toneStyle.bg, border: `1px solid ${toneStyle.border}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18,
                    }}>
                      {icon}
                    </div>

                    {/* Conteúdo */}
                    <div
                      style={{ flex: 1, cursor: n.rotaDestino ? 'pointer' : 'default', minWidth: 0 }}
                      onClick={() => handleClick(n)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                        {!n.lida && (
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#e56b3b', flexShrink: 0, display: 'inline-block' }} />
                        )}
                        <span style={{ fontWeight: n.lida ? 500 : 700, fontSize: 14, color: '#111827' }}>
                          {n.titulo}
                        </span>
                        <span style={{
                          fontSize: 10, padding: '1px 7px', borderRadius: 4,
                          background: toneStyle.bg, color: toneStyle.color,
                          border: `1px solid ${toneStyle.border}`, fontWeight: 600,
                          flexShrink: 0,
                        }}>
                          {TYPE_LABEL[n.tipo] ?? n.tipo}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>
                        {n.descricao}
                      </div>
                    </div>

                    {/* Timestamp + ações */}
                    <div style={{ flexShrink: 0, textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <span style={{ fontSize: 11, color: '#9ca3af', whiteSpace: 'nowrap' }}>
                        {relativeTime(n.criadaEm)}
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {!n.lida && (
                          <button
                            onClick={e => { e.stopPropagation(); markAsRead(n.id) }}
                            title="Marcar como lida"
                            style={{
                              border: 'none', background: '#f0fdf4', color: '#16a34a',
                              borderRadius: 6, padding: '3px 8px', cursor: 'pointer', fontSize: 11, fontWeight: 600,
                            }}
                          >
                            Lida
                          </button>
                        )}
                        <button
                          onClick={e => { e.stopPropagation(); deleteNotification(n.id) }}
                          title="Excluir notificação"
                          style={{
                            border: 'none', background: '#fef2f2', color: '#dc2626',
                            borderRadius: 6, padding: '3px 8px', cursor: 'pointer', fontSize: 11,
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Paginação */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  padding: '6px 14px', borderRadius: 6, border: '1px solid #e5e7eb',
                  background: page === 1 ? '#f9fafb' : '#fff', color: page === 1 ? '#9ca3af' : '#374151',
                  cursor: page === 1 ? 'default' : 'pointer', fontSize: 13,
                }}
              >
                ← Anterior
              </button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page + i - 2
                if (p > totalPages) return null
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    style={{
                      padding: '6px 12px', borderRadius: 6, border: '1px solid',
                      borderColor: p === page ? 'var(--stg-navy)' : '#e5e7eb',
                      background: p === page ? 'var(--stg-navy)' : '#fff',
                      color: p === page ? '#fff' : '#374151',
                      cursor: 'pointer', fontSize: 13, fontWeight: p === page ? 700 : 400,
                    }}
                  >
                    {p}
                  </button>
                )
              })}

              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{
                  padding: '6px 14px', borderRadius: 6, border: '1px solid #e5e7eb',
                  background: page === totalPages ? '#f9fafb' : '#fff',
                  color: page === totalPages ? '#9ca3af' : '#374151',
                  cursor: page === totalPages ? 'default' : 'pointer', fontSize: 13,
                }}
              >
                Próxima →
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
