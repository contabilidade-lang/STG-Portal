import React, { useMemo, useState } from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { MOCK_AUDITORIA, type AuditoriaEntry, type AuditoriaAcao, type AuditoriaEntidade } from '../../mocks/auditoria.mock'
import { useAuditoriaStore } from '../../stores/auditoria.store'

// ─── Constantes ───────────────────────────────────────────────────────────────

const ACAO_LABELS: Partial<Record<AuditoriaAcao, string>> = {
  'login':                      'Login',
  'logout':                     'Logout',
  'cotacao.aprovar':            'Cotação aprovada',
  'cotacao.recusar':            'Cotação recusada',
  'cotacao.solicitar_complemento': 'Complemento solicitado',
  'sinistro.aprovar':           'Sinistro aprovado',
  'sinistro.pagar':             'Sinistro pago',
  'sinistro.negar':             'Sinistro negado',
  'apolice.emitir':             'Apólice emitida',
  'apolice.cancelar':           'Apólice cancelada',
  'apolice.endosso':            'Endosso criado',
  'usuario.criar':              'Usuário criado',
  'usuario.editar':             'Usuário editado',
  'usuario.permissao':          'Permissões alteradas',
  'usuario.desativar':          'Usuário desativado',
  'produto.criar':              'Produto criado',
  'produto.editar':             'Produto editado',
  'produto.cobertura':          'Cobertura alterada',
  'corretora.editar':           'Corretora editada',
  'corretora.desativar':        'Corretora desativada',
  'regra.criar':                'Regra criada',
  'regra.editar':               'Regra editada',
  'regra.desativar':            'Regra desativada',
  'segurado.criar':             'Segurado criado',
  'segurado.editar':            'Segurado editado',
  'relatorio.exportar':         'Relatório exportado',
  'config.editar':              'Config alterada',
  // aliases from useAuditLog
  'regra.remover':              'Regra removida',
} as Record<string, string>

interface AcaoMeta {
  bg: string
  color: string
  icon: string
}

function getAcaoMeta(acao: string): AcaoMeta {
  if (acao === 'login' || acao === 'logout')
    return { bg: '#f0fdf4', color: '#166534', icon: 'log-in' }
  if (acao.includes('aprovar') || acao.includes('pagar') || acao.includes('emitir') || acao.includes('criar'))
    return { bg: '#eff6ff', color: '#1d4ed8', icon: 'check-circle' }
  if (acao.includes('recusar') || acao.includes('negar') || acao.includes('cancelar') || acao.includes('desativar') || acao.includes('remover'))
    return { bg: '#fef2f2', color: '#dc2626', icon: 'x-circle' }
  if (acao.includes('editar') || acao.includes('permissao') || acao.includes('complemento') || acao.includes('cobertura'))
    return { bg: '#fef9c3', color: '#a16207', icon: 'edit' }
  if (acao.includes('exportar'))
    return { bg: '#fdf4ff', color: '#7e22ce', icon: 'download' }
  return { bg: '#f3f4f6', color: '#374151', icon: 'activity' }
}

const ENTIDADES: AuditoriaEntidade[] = [
  'Cotação', 'Sinistro', 'Apólice', 'Usuário', 'Produto',
  'Corretora', 'Regra', 'Segurado', 'Relatório', 'Config', 'Sistema',
]

const PERIOD_OPTIONS = [
  { label: 'Últimos 30 dias',  days: 30 },
  { label: 'Últimos 90 dias',  days: 90 },
  { label: 'Últimos 12 meses', days: 365 },
  { label: 'Tudo',             days: 9999 },
]

const PAGE_SIZE = 50

// ─── Helpers de data ──────────────────────────────────────────────────────────

function fmtDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function fmtTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function daysAgo(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d
}

// ─── Row ──────────────────────────────────────────────────────────────────────

function AuditoriaRow({ entry }: { entry: AuditoriaEntry }) {
  const [expanded, setExpanded] = useState(false)
  const meta = getAcaoMeta(entry.acao)
  const label = ACAO_LABELS[entry.acao as keyof typeof ACAO_LABELS] ?? entry.acao

  const roleBadge: Record<string, { bg: string; color: string }> = {
    admin:      { bg: '#fdf4ff', color: '#7e22ce' },
    backoffice: { bg: '#fef9c3', color: '#a16207' },
    corretor:   { bg: '#eff6ff', color: '#1d4ed8' },
  }
  const rb = roleBadge[entry.usuarioRole] ?? { bg: '#f3f4f6', color: '#374151' }

  return (
    <>
      <tr
        style={{
          borderBottom: expanded ? 'none' : '1px solid #f3f4f6',
          cursor: entry.detalhes ? 'pointer' : 'default',
          background: expanded ? '#f9fafb' : 'transparent',
          transition: 'background .1s',
        }}
        onClick={() => entry.detalhes && setExpanded(e => !e)}
      >
        {/* Data/Hora */}
        <td style={{ padding: '0.75rem 1rem', whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{fmtDate(entry.ts)}</div>
          <div style={{ fontSize: 11, color: '#9ca3af' }}>{fmtTime(entry.ts)}</div>
        </td>

        {/* Usuário */}
        <td style={{ padding: '0.75rem 1rem' }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: '#111827' }}>{entry.usuarioNome}</div>
          <span style={{
            display: 'inline-block', padding: '1px 7px', borderRadius: 999,
            fontSize: 10, fontWeight: 700,
            background: rb.bg, color: rb.color, marginTop: 3,
          }}>
            {entry.usuarioRole}
          </span>
        </td>

        {/* Ação */}
        <td style={{ padding: '0.75rem 1rem' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '3px 10px', borderRadius: 999,
            fontSize: 11, fontWeight: 700,
            background: meta.bg, color: meta.color,
          }}>
            {label}
          </span>
        </td>

        {/* Entidade */}
        <td style={{ padding: '0.75rem 1rem' }}>
          <div style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>{entry.entidade}</div>
          <div style={{ fontSize: 11, color: '#9ca3af' }}>{entry.entidadeDesc}</div>
        </td>

        {/* IP */}
        <td style={{ padding: '0.75rem 1rem' }}>
          <span style={{ fontSize: 12, color: '#9ca3af', fontFamily: 'monospace' }}>
            {entry.ip}
          </span>
        </td>

        {/* Expandir */}
        <td style={{ padding: '0.75rem 0.75rem', textAlign: 'center' }}>
          {entry.detalhes ? (
            <button
              onClick={e => { e.stopPropagation(); setExpanded(ex => !ex) }}
              style={{
                border: 'none', background: 'none', cursor: 'pointer',
                color: '#9ca3af', padding: 4, borderRadius: 4,
                display: 'flex', alignItems: 'center',
              }}
              title={expanded ? 'Recolher' : 'Ver detalhes'}
            >
              <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={14} />
            </button>
          ) : null}
        </td>
      </tr>

      {expanded && entry.detalhes && (
        <tr style={{ borderBottom: '1px solid #f3f4f6', background: '#f9fafb' }}>
          <td colSpan={6} style={{ padding: '0 1rem 0.875rem 1rem' }}>
            <div style={{
              background: '#fff', borderRadius: 8, padding: '0.75rem 1rem',
              border: '1px solid #e5e7eb', fontSize: 12, color: '#374151',
              lineHeight: 1.6,
            }}>
              <span style={{ fontWeight: 600, color: '#6b7280', marginRight: 8 }}>Detalhes:</span>
              {entry.detalhes}
              {entry.entidadeId && (
                <span style={{ marginLeft: 12, color: '#9ca3af' }}>
                  · ID: <code style={{ fontSize: 11 }}>{entry.entidadeId}</code>
                </span>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AuditoriaList() {
  const sessionLog = useAuditoriaStore(s => s.sessionLog)

  const [searchUser,      setSearchUser]      = useState('')
  const [filterEntidade,  setFilterEntidade]  = useState<AuditoriaEntidade | 'todas'>('todas')
  const [filterAcao,      setFilterAcao]      = useState<AuditoriaAcao | 'todas'>('todas')
  const [filterPeriod,    setFilterPeriod]    = useState(30)
  const [page,            setPage]            = useState(1)

  // Merge: session log (mais recentes) + mock (histórico)
  const allEntries = useMemo<AuditoriaEntry[]>(() => {
    const mockList = [...MOCK_AUDITORIA]
    // Merge sem duplicar por id
    const ids = new Set(sessionLog.map(e => e.id))
    const merged = [...sessionLog, ...mockList.filter(e => !ids.has(e.id))]
    // Ordenar: mais recente primeiro
    return merged.sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
  }, [sessionLog])

  // Todas ações únicas para o select
  const acoesList = useMemo<string[]>(() => {
    const set = new Set<string>()
    allEntries.forEach(e => set.add(e.acao))
    return Array.from(set).sort()
  }, [allEntries])

  // Filtros
  const filtered = useMemo(() => {
    const cutoff = daysAgo(filterPeriod)
    return allEntries.filter(e => {
      if (new Date(e.ts) < cutoff) return false
      if (searchUser && !e.usuarioNome.toLowerCase().includes(searchUser.toLowerCase())) return false
      if (filterEntidade !== 'todas' && e.entidade !== filterEntidade) return false
      if (filterAcao !== 'todas' && e.acao !== filterAcao) return false
      return true
    })
  }, [allEntries, filterPeriod, searchUser, filterEntidade, filterAcao])

  // Paginação
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // Reset page on filter change
  function applyFilter<T>(setter: (v: T) => void) {
    return (v: T) => { setter(v); setPage(1) }
  }

  // Stats rápidas
  const statsToday = allEntries.filter(e => {
    const d = new Date(e.ts)
    const now = new Date()
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth()
  }).length

  const sessionCount = sessionLog.length

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Administração' }, { label: 'Auditoria' }]} />

        <div className="page">
          {/* Header */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--stg-navy)', marginBottom: 4 }}>
              Log de Auditoria
            </h1>
            <p style={{ fontSize: 14, color: '#6b7280' }}>
              Histórico completo de ações realizadas no sistema por todos os usuários.
            </p>
          </div>

          {/* KPI strip */}
          <div style={{ display: 'flex', gap: '0.875rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Total de registros',      value: allEntries.length,  color: 'var(--stg-navy)' },
              { label: 'Eventos hoje',             value: statsToday,          color: '#166534' },
              { label: 'Nesta sessão (demo)',      value: sessionCount,        color: '#1d4ed8' },
              { label: 'Filtrados / exibidos',     value: `${filtered.length} / ${paginated.length}`, color: '#374151' },
            ].map(k => (
              <div key={k.label} style={{
                background: '#fff', borderRadius: 10, padding: '0.875rem 1.25rem',
                border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: 2,
                minWidth: 140,
              }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Sessão badge */}
          {sessionCount > 0 && (
            <div style={{
              background: '#eff6ff', border: '1px solid #bfdbfe',
              borderRadius: 10, padding: '0.75rem 1.25rem',
              marginBottom: '1.25rem', fontSize: 13, color: '#1d4ed8',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <Icon name="activity" size={15} />
              <span>
                <strong>{sessionCount}</strong> nova{sessionCount !== 1 ? 's' : ''} entrada{sessionCount !== 1 ? 's' : ''} gerada{sessionCount !== 1 ? 's' : ''} nesta sessão — aparecem no topo da lista com IP <code>127.0.0.1</code>.
              </span>
            </div>
          )}

          {/* Filtros */}
          <div style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
            padding: '1rem 1.25rem', marginBottom: '1.25rem',
            display: 'flex', flexWrap: 'wrap', gap: '0.875rem', alignItems: 'flex-end',
          }}>
            {/* Busca por usuário */}
            <div style={{ flex: 1, minWidth: 180 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>
                Usuário
              </label>
              <div style={{ position: 'relative' }}>
                <Icon name="search" size={13} style={{
                  position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)',
                  color: '#9ca3af', pointerEvents: 'none',
                }} />
                <input
                  type="text" value={searchUser}
                  onChange={e => applyFilter(setSearchUser)(e.target.value)}
                  placeholder="Buscar por nome..."
                  style={{
                    width: '100%', paddingLeft: 28, paddingRight: '0.75rem',
                    paddingTop: '0.5rem', paddingBottom: '0.5rem',
                    borderRadius: 8, border: '1px solid #e5e7eb',
                    fontSize: 13, outline: 'none', boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            {/* Entidade */}
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>
                Entidade
              </label>
              <select
                value={filterEntidade}
                onChange={e => applyFilter(setFilterEntidade)(e.target.value as AuditoriaEntidade | 'todas')}
                style={{
                  padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #e5e7eb',
                  fontSize: 13, outline: 'none', cursor: 'pointer', background: '#fff',
                }}
              >
                <option value="todas">Todas entidades</option>
                {ENTIDADES.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>

            {/* Tipo de ação */}
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>
                Tipo de ação
              </label>
              <select
                value={filterAcao}
                onChange={e => applyFilter(setFilterAcao)(e.target.value as AuditoriaAcao | 'todas')}
                style={{
                  padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #e5e7eb',
                  fontSize: 13, outline: 'none', cursor: 'pointer', background: '#fff',
                  maxWidth: 220,
                }}
              >
                <option value="todas">Todas as ações</option>
                {acoesList.map(a => (
                  <option key={a} value={a}>
                    {ACAO_LABELS[a as keyof typeof ACAO_LABELS] ?? a}
                  </option>
                ))}
              </select>
            </div>

            {/* Período */}
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>
                Período
              </label>
              <div style={{ display: 'flex', gap: 4 }}>
                {PERIOD_OPTIONS.map(p => (
                  <button
                    key={p.days}
                    onClick={() => applyFilter(setFilterPeriod)(p.days)}
                    style={{
                      padding: '0.4rem 0.75rem', borderRadius: 6, cursor: 'pointer', fontSize: 11,
                      border: filterPeriod === p.days ? 'none' : '1px solid #e5e7eb',
                      background: filterPeriod === p.days ? 'var(--stg-navy)' : '#fff',
                      color: filterPeriod === p.days ? '#fff' : '#6b7280',
                      fontWeight: filterPeriod === p.days ? 600 : 400,
                      whiteSpace: 'nowrap', transition: 'all .15s',
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Clear */}
            {(searchUser || filterEntidade !== 'todas' || filterAcao !== 'todas' || filterPeriod !== 30) && (
              <button
                onClick={() => {
                  setSearchUser(''); setFilterEntidade('todas')
                  setFilterAcao('todas'); setFilterPeriod(30); setPage(1)
                }}
                style={{
                  padding: '0.5rem 0.875rem', borderRadius: 8, border: '1px solid #fca5a5',
                  background: '#fef2f2', color: '#dc2626', fontSize: 12,
                  cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5,
                  alignSelf: 'flex-end',
                }}
              >
                <Icon name="x" size={12} /> Limpar filtros
              </button>
            )}
          </div>

          {/* Tabela */}
          <div style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
            overflow: 'hidden',
          }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                    {['Data / Hora', 'Usuário', 'Ação', 'Entidade', 'IP', ''].map(h => (
                      <th key={h} style={{
                        padding: '0.75rem 1rem',
                        textAlign: 'left',
                        fontSize: 11, fontWeight: 600,
                        color: '#6b7280', textTransform: 'uppercase',
                        letterSpacing: '0.05em', whiteSpace: 'nowrap',
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{
                        padding: '3rem', textAlign: 'center', color: '#9ca3af',
                      }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
                        <div style={{ fontWeight: 600, color: '#6b7280' }}>Nenhum registro encontrado</div>
                        <div style={{ fontSize: 12, marginTop: 4 }}>
                          Tente ajustar os filtros de busca ou período
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginated.map(entry => (
                      <AuditoriaRow key={entry.id} entry={entry} />
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div style={{
                padding: '0.875rem 1.25rem', borderTop: '1px solid #e5e7eb',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: '0.75rem',
              }}>
                <span style={{ fontSize: 12, color: '#6b7280' }}>
                  Página {page} de {totalPages} · {filtered.length} registros filtrados
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() => setPage(1)} disabled={page === 1}
                    style={{
                      padding: '0.35rem 0.625rem', borderRadius: 6, fontSize: 11,
                      border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer',
                      opacity: page === 1 ? 0.4 : 1,
                    }}
                  >
                    ««
                  </button>
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    style={{
                      padding: '0.35rem 0.75rem', borderRadius: 6, fontSize: 12,
                      border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer',
                      opacity: page === 1 ? 0.4 : 1,
                    }}
                  >
                    ‹ Anterior
                  </button>

                  {/* Páginas numéricas */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let p: number
                    if (totalPages <= 5) {
                      p = i + 1
                    } else if (page <= 3) {
                      p = i + 1
                    } else if (page >= totalPages - 2) {
                      p = totalPages - 4 + i
                    } else {
                      p = page - 2 + i
                    }
                    return (
                      <button
                        key={p} onClick={() => setPage(p)}
                        style={{
                          padding: '0.35rem 0.625rem', borderRadius: 6, fontSize: 12,
                          minWidth: 32,
                          border: page === p ? 'none' : '1px solid #e5e7eb',
                          background: page === p ? 'var(--stg-navy)' : '#fff',
                          color: page === p ? '#fff' : '#374151',
                          fontWeight: page === p ? 700 : 400,
                          cursor: 'pointer',
                        }}
                      >
                        {p}
                      </button>
                    )
                  })}

                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                    style={{
                      padding: '0.35rem 0.75rem', borderRadius: 6, fontSize: 12,
                      border: '1px solid #e5e7eb', background: '#fff',
                      cursor: page === totalPages ? 'not-allowed' : 'pointer',
                      opacity: page === totalPages ? 0.4 : 1,
                    }}
                  >
                    Próxima ›
                  </button>
                  <button
                    onClick={() => setPage(totalPages)} disabled={page === totalPages}
                    style={{
                      padding: '0.35rem 0.625rem', borderRadius: 6, fontSize: 11,
                      border: '1px solid #e5e7eb', background: '#fff',
                      cursor: page === totalPages ? 'not-allowed' : 'pointer',
                      opacity: page === totalPages ? 0.4 : 1,
                    }}
                  >
                    »»
                  </button>
                </div>
              </div>
            )}

            {paginated.length > 0 && totalPages <= 1 && (
              <div style={{
                padding: '0.625rem 1.25rem', borderTop: '1px solid #f3f4f6',
                fontSize: 12, color: '#9ca3af',
              }}>
                {filtered.length} registro{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''} · ordenado por data desc
              </div>
            )}
          </div>

          {/* Legenda */}
          <div style={{
            marginTop: '1rem', fontSize: 11, color: '#9ca3af',
            display: 'flex', gap: '1.5rem', flexWrap: 'wrap',
          }}>
            <span>💡 Clique em uma linha para expandir os detalhes da ação</span>
            <span>📡 Entradas com IP 127.0.0.1 foram geradas nesta sessão de demonstração</span>
            <span>🔒 Este log é somente leitura. Entradas do MOCK_AUDITORIA são imutáveis.</span>
          </div>
        </div>
      </div>
    </div>
  )
}
