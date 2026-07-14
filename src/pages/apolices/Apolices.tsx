import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useApolices } from '../../hooks/queries/useApolices'
import { fmtBRL, fmtDate, vigenciaPct, diasRestantes } from '../../utils/format'
import type { StatusApolice } from '../../types/Apolice'

// ─── Mapa de status → badge tone ─────────────────────────────────────────────
const STATUS_TONE: Record<StatusApolice, string> = {
  ativa:     'sage',
  cancelada: 'terra',
  vencida:   'amber',
  renovada:  'navy',
  suspensa:  'amber',
}

const STATUS_LABEL: Record<StatusApolice, string> = {
  ativa:     'Vigente',
  cancelada: 'Cancelada',
  vencida:   'Vencida',
  renovada:  'Renovada',
  suspensa:  'Suspensa',
}

// ─── Filtros de status ────────────────────────────────────────────────────────
type FilterKey = 'todas' | 'ativa' | 'vencida' | 'cancelada' | 'renovada'

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'todas',     label: 'Todas' },
  { key: 'ativa',     label: 'Vigentes' },
  { key: 'vencida',   label: 'A renovar' },
  { key: 'cancelada', label: 'Canceladas' },
  { key: 'renovada',  label: 'Renovadas' },
]

export default function Apolices() {
  const navigate = useNavigate()
  const [search, setSearch]       = useState('')
  const [filterKey, setFilterKey] = useState<FilterKey>('todas')

  // ─── Dados via hook (React Query) ─────────────────────────────────────────
  const { data: apolices, isLoading, isError } = useApolices(
    filterKey !== 'todas' ? { status: filterKey as StatusApolice } : undefined
  )

  // Filtro de busca aplicado client-side sobre o resultado do hook
  const filtered = (apolices ?? []).filter(a => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      a.numero.toLowerCase().includes(q)      ||
      a.seguradoNome.toLowerCase().includes(q) ||
      a.produtoNome.toLowerCase().includes(q)
    )
  })

  // KPIs calculados a partir dos dados reais
  const totalAtivas    = (apolices ?? []).filter(a => a.status === 'ativa').length
  const renovar30      = (apolices ?? []).filter(a => {
    const d = diasRestantes(a.vigenciaFim)
    return a.status === 'ativa' && d >= 0 && d <= 30
  }).length
  const comSinistro    = 0 // derivado dos sinistros — KPI estático por ora
  const premioTotal    = (apolices ?? [])
    .filter(a => a.status === 'ativa')
    .reduce((acc, a) => acc + a.premioTotal, 0)

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={['Apólices']}
          actions={
            <>
              <button className="btn btn--ghost btn--sm">
                <Icon name="download" size={14} /> Exportar CSV
              </button>
              <button className="btn btn--ghost btn--sm">
                <Icon name="filter" size={14} /> Personalizar
              </button>
            </>
          }
        />

        <div className="page">
          {/* ─── Header ──────────────────────────────────────────────────── */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '24px' }}>
            <div>
              <div className="eyebrow">Módulo · Apólices</div>
              <h1 className="h-page" style={{ marginTop: '8px' }}>Apólices</h1>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '5px 0 0' }}>
                {isLoading ? 'Carregando…' : (
                  <>
                    <strong>{totalAtivas}</strong> apólices vigentes
                    {premioTotal > 0 && <> · {fmtBRL(premioTotal)} em prêmio anual</>}
                    {renovar30 > 0 && <> · <strong style={{ color: 'var(--amber-600)' }}>{renovar30}</strong> renovações nos próximos 30 dias</>}
                  </>
                )}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
              {[
                { l: 'Vigentes',   v: String(totalAtivas), c: 'var(--emerald-600)' },
                { l: 'Renovar 30d', v: String(renovar30),  c: 'var(--amber-600)' },
                { l: 'Sinistros',  v: String(comSinistro),  c: 'var(--coral-600)' },
              ].map((k, i) => (
                <div key={i} style={{
                  padding: '10px 18px', background: '#fff', border: '1px solid var(--border)',
                  borderRadius: '12px', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>{k.l}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginTop: '2px', letterSpacing: '-0.01em', lineHeight: 1, color: k.c, fontFeatureSettings: '"tnum"' }}>{k.v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ─── Filtros ──────────────────────────────────────────────────── */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Icon name="search" size={14} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por apólice, cliente ou produto…"
                className="field__input" style={{ paddingLeft: '38px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '3px', background: '#fff', padding: '3px', borderRadius: '10px', border: '1px solid var(--border)' }}>
              {FILTERS.map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilterKey(f.key)}
                  style={{
                    padding: '6px 14px', fontSize: '12.5px', border: 0, borderRadius: '7px',
                    background: filterKey === f.key ? 'var(--stg-navy-900)' : 'transparent',
                    color: filterKey === f.key ? '#fff' : 'var(--text-secondary)',
                    fontWeight: filterKey === f.key ? 600 : 400,
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button className="btn btn--ghost btn--sm">
              <Icon name="calendar" size={13} /> 2026
            </button>
          </div>

          {/* ─── Tabela ───────────────────────────────────────────────────── */}
          <div style={{ flex: 1, background: '#fff', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>

            {/* Loading state */}
            {isLoading && (
              <div style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{
                  width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--stg-navy-800)',
                  borderRadius: '50%', animation: 'spin 0.8s linear infinite',
                  margin: '0 auto 12px', display: 'block',
                }} />
                Carregando apólices…
              </div>
            )}

            {/* Error state */}
            {isError && !isLoading && (
              <div style={{ padding: '48px', textAlign: 'center', color: 'var(--coral-600)' }}>
                <Icon name="alert" size={24} />
                <div style={{ marginTop: '8px', fontSize: '14px' }}>Erro ao carregar apólices.</div>
              </div>
            )}

            {/* Empty state */}
            {!isLoading && !isError && filtered.length === 0 && (
              <div style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Icon name="policy" size={32} />
                <div style={{ marginTop: '12px', fontSize: '14px', fontWeight: 500 }}>
                  Nenhuma apólice encontrada.
                </div>
                {search && (
                  <div style={{ marginTop: '6px', fontSize: '13px' }}>
                    Tente ajustar o filtro de busca.
                  </div>
                )}
              </div>
            )}

            {/* Table */}
            {!isLoading && !isError && filtered.length > 0 && (
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: '130px' }}>Apólice</th>
                    <th>Cliente</th>
                    <th>Produto</th>
                    <th style={{ width: '200px' }}>Vigência</th>
                    <th style={{ width: '120px' }}>Restam</th>
                    <th style={{ width: '140px' }}>Status</th>
                    <th style={{ width: '140px', textAlign: 'right' }}>Prêmio Total</th>
                    <th style={{ width: '80px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 50).map(a => {
                    const dias   = diasRestantes(a.vigenciaFim)
                    const pct    = vigenciaPct(a.vigenciaInicio, a.vigenciaFim)
                    const tone   = STATUS_TONE[a.status]
                    const label  = STATUS_LABEL[a.status]
                    const quase  = dias >= 0 && dias <= 45 && a.status === 'ativa'
                    const detailPath = `/apolices/${a.id}/visao-geral`

                    return (
                      <tr
                        key={a.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(detailPath)}
                      >
                        {/* Número */}
                        <td>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 600, color: 'var(--stg-navy-800)' }}>
                            {a.numero}
                          </span>
                        </td>

                        {/* Cliente → link para /segurados/:id/dados */}
                        <td style={{ maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <Link
                            to={`/segurados/${a.seguradoId}/dados`}
                            onClick={e => e.stopPropagation()}
                            style={{
                              fontWeight: 500, color: 'var(--text-primary)',
                              textDecoration: 'none',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.color = 'var(--stg-navy-700)')}
                            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                          >
                            {a.seguradoNome}
                          </Link>
                        </td>

                        {/* Produto */}
                        <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                          {a.produtoNome}
                        </td>

                        {/* Vigência */}
                        <td style={{ color: 'var(--text-secondary)', fontSize: '12.5px', fontFamily: 'var(--font-mono)' }}>
                          {fmtDate(a.vigenciaInicio)} → {fmtDate(a.vigenciaFim)}
                        </td>

                        {/* Dias restantes com barra */}
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div style={{ height: '4px', background: 'var(--gray-100)', borderRadius: '2px', overflow: 'hidden' }}>
                              <div style={{
                                height: '100%', width: `${pct}%`,
                                background: quase ? 'var(--amber-500)' : a.status === 'ativa' ? 'var(--stg-navy-800)' : 'var(--gray-300)',
                                borderRadius: '2px',
                              }} />
                            </div>
                            <span style={{
                              fontFamily: 'var(--font-mono)', fontSize: '11.5px',
                              color: quase ? 'var(--amber-600)' : dias < 0 ? 'var(--coral-600)' : 'var(--text-muted)',
                              fontWeight: quase ? 700 : 400,
                            }}>
                              {dias < 0 ? `Venceu há ${Math.abs(dias)}d` : `${dias} dias`}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`badge badge--${tone}`} style={{ alignSelf: 'flex-start' }}>
                            <span className="badge__dot" />{label}
                          </span>
                          {quase && (
                            <div style={{ fontSize: '10px', color: 'var(--amber-600)', fontWeight: 600, marginTop: '3px' }}>
                              Renova em breve
                            </div>
                          )}
                        </td>

                        {/* Prêmio */}
                        <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontFeatureSettings: '"tnum"', fontWeight: 600 }}>
                          {fmtBRL(a.premioTotal)}
                        </td>

                        {/* Ações */}
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                            <button
                              className="topbar__icon-btn"
                              title="Ver detalhe"
                              onClick={() => navigate(detailPath)}
                            >
                              <Icon name="eye" size={14} />
                            </button>
                            <button className="topbar__icon-btn" title="Mais opções">
                              <Icon name="more" size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}

            {/* Footer */}
            {!isLoading && filtered.length > 0 && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--gray-50)',
              }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Mostrando {Math.min(filtered.length, 50)} de {filtered.length} apólice{filtered.length !== 1 ? 's' : ''}
                  {filtered.length > 50 && ' (máx. 50 por página)'}
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button className="btn btn--ghost btn--sm"><Icon name="chevronLeft" size={14} /></button>
                  <button className="btn btn--ghost btn--sm" style={{
                    background: 'var(--stg-navy-800)', color: '#fff', border: 'none',
                  }}>1</button>
                  <button className="btn btn--ghost btn--sm"><Icon name="chevronRight" size={14} /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
