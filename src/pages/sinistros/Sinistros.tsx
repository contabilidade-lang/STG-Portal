import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useSinistros } from '../../hooks/queries/useSinistros'
import { fmtBRL, fmtDate } from '../../utils/format'
import { IfCan } from '../../components/auth/IfCan'
import type { StatusSinistro } from '../../types/Sinistro'

// ─── Mapeamentos de status ────────────────────────────────────────────────────
const STATUS_SIN: Record<StatusSinistro, { label: string; tone: string }> = {
  aviso:     { label: 'Aviso',         tone: 'navy' },
  regulacao: { label: 'Em regulação',  tone: 'amber' },
  aprovado:  { label: 'Aprovado',      tone: 'sage' },
  pago:      { label: 'Pago',          tone: 'sage' },
  negado:    { label: 'Negado',        tone: 'terra' },
  reaberto:  { label: 'Reaberto',      tone: 'amber' },
}

// ─── Filtros ──────────────────────────────────────────────────────────────────
type FilterKey = 'todos' | StatusSinistro

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'todos',     label: 'Todos' },
  { key: 'aviso',     label: 'Aviso' },
  { key: 'regulacao', label: 'Em regulação' },
  { key: 'aprovado',  label: 'Aprovado' },
  { key: 'pago',      label: 'Pago' },
  { key: 'negado',    label: 'Negado' },
]

export default function Sinistros() {
  const navigate  = useNavigate()
  const [filterKey, setFilterKey] = useState<FilterKey>('todos')
  const [search, setSearch]       = useState('')

  // ─── Dados via hook ────────────────────────────────────────────────────────
  const { data: sinistros, isLoading, isError } = useSinistros(
    filterKey !== 'todos' ? { status: filterKey as StatusSinistro } : undefined
  )

  const filtered = (sinistros ?? []).filter(s => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      s.numero.toLowerCase().includes(q)          ||
      s.seguradoNome.toLowerCase().includes(q)    ||
      s.tipoOcorrencia.toLowerCase().includes(q)  ||
      s.apoliceNumero.toLowerCase().includes(q)
    )
  })

  // KPIs calculados
  const criticos    = (sinistros ?? []).filter(s => s.status === 'aviso' || s.status === 'regulacao').length
  const emRegulacao = (sinistros ?? []).filter(s => s.status === 'regulacao').length
  const pagoCount   = (sinistros ?? []).filter(s => s.status === 'pago').length
  const totalReserva = (sinistros ?? []).reduce((acc, s) => acc + s.valorReserva, 0)
  const totalPago    = (sinistros ?? []).reduce((acc, s) => acc + s.valorPago, 0)
  const sinistralidade = totalReserva > 0
    ? ((totalPago / totalReserva) * 100).toFixed(1) + '%'
    : '—'

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={['Sinistros']}
          actions={
            <IfCan perm="sinistro.criar">
              <button className="btn btn--accent btn--sm">
                <Icon name="plus" size={14} /> Abrir sinistro
              </button>
            </IfCan>
          }
        />

        <div className="page">
          {/* ─── Header ──────────────────────────────────────────────────── */}
          <div>
            <div className="eyebrow">Módulo · Sinistros</div>
            <h1 className="h-page" style={{ marginTop: '8px' }}>Sinistros</h1>
          </div>

          {/* ─── KPIs ─────────────────────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {[
              { l: 'Abertos críticos', v: String(criticos),    bc: 'var(--coral-600)', bg: 'var(--coral-50)' },
              { l: 'Em regulação',     v: String(emRegulacao), bc: 'var(--amber-600)', bg: 'var(--amber-50)' },
              { l: 'Pagos',            v: String(pagoCount),   bc: 'var(--emerald-600)', bg: 'var(--emerald-50)' },
              { l: 'Sinistralidade',   v: sinistralidade,      bc: 'var(--stg-navy-800)', bg: 'var(--stg-navy-50)' },
            ].map((k, i) => (
              <div key={i} className="kpi" style={{ borderLeft: `3px solid ${k.bc}` }}>
                <div className="kpi__label">{k.l}</div>
                <div className="kpi__value" style={{ color: k.bc, fontSize: '40px' }}>{k.v}</div>
              </div>
            ))}
          </div>

          {/* ─── Busca + filtros ──────────────────────────────────────────── */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Icon name="search" size={14} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por sinistro, apólice, cliente ou tipo…"
                className="field__input" style={{ paddingLeft: '38px' }}
              />
            </div>
            <div className="segmented" style={{ width: 'fit-content' }}>
              {FILTERS.map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilterKey(f.key)}
                  className={`segmented__item ${filterKey === f.key ? 'is-active' : ''}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* ─── Tabela ───────────────────────────────────────────────────── */}
          <div style={{ flex: 1, background: '#fff', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>

            {/* Loading */}
            {isLoading && (
              <div style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{
                  width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--stg-navy-800)',
                  borderRadius: '50%', animation: 'spin 0.8s linear infinite',
                  margin: '0 auto 12px',
                }} />
                Carregando sinistros…
              </div>
            )}

            {/* Error */}
            {isError && !isLoading && (
              <div style={{ padding: '48px', textAlign: 'center', color: 'var(--coral-600)' }}>
                <Icon name="alert" size={24} />
                <div style={{ marginTop: '8px', fontSize: '14px' }}>Erro ao carregar sinistros.</div>
              </div>
            )}

            {/* Empty */}
            {!isLoading && !isError && filtered.length === 0 && (
              <div style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Icon name="shield" size={32} />
                <div style={{ marginTop: '12px', fontSize: '14px', fontWeight: 500 }}>
                  Nenhum sinistro encontrado.
                </div>
              </div>
            )}

            {/* Table */}
            {!isLoading && !isError && filtered.length > 0 && (
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: '110px' }}>Nº Sinistro</th>
                    <th style={{ width: '130px' }}>Apólice</th>
                    <th>Cliente</th>
                    <th>Tipo de Ocorrência</th>
                    <th style={{ width: '110px' }}>Ocorrido em</th>
                    <th style={{ width: '150px' }}>Status</th>
                    <th style={{ width: '160px', textAlign: 'right' }}>Reserva / Pago</th>
                    <th style={{ width: '60px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 50).map(s => {
                    const st = STATUS_SIN[s.status] ?? { label: s.status, tone: 'navy' }
                    const detailPath = `/sinistros/${s.id}`

                    return (
                      <tr
                        key={s.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(detailPath)}
                      >
                        {/* Número do sinistro */}
                        <td>
                          <span style={{
                            fontFamily: 'var(--font-mono)', fontSize: '13px',
                            fontWeight: 700, color: 'var(--stg-navy-800)',
                          }}>
                            {s.numero}
                          </span>
                        </td>

                        {/* Apólice → link para /apolices/:id/visao-geral */}
                        <td>
                          <Link
                            to={`/apolices/${s.apoliceId}/visao-geral`}
                            onClick={e => e.stopPropagation()}
                            style={{
                              fontFamily: 'var(--font-mono)', fontSize: '12.5px',
                              color: 'var(--stg-navy-700)', fontWeight: 600,
                              textDecoration: 'none',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                            onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
                          >
                            {s.apoliceNumero}
                          </Link>
                        </td>

                        {/* Cliente */}
                        <td style={{ fontWeight: 500 }}>{s.seguradoNome}</td>

                        {/* Tipo */}
                        <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                          {s.tipoOcorrencia}
                        </td>

                        {/* Data */}
                        <td style={{ fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                          {fmtDate(s.dataOcorrencia)}
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`badge badge--${st.tone}`}>
                            <span className="badge__dot" />{st.label}
                          </span>
                        </td>

                        {/* Reserva / Pago */}
                        <td style={{ textAlign: 'right' }}>
                          <div style={{
                            fontSize: '12.5px', fontFamily: 'var(--font-mono)',
                            fontFeatureSettings: '"tnum"',
                          }}>
                            <div style={{ color: 'var(--text-secondary)' }}>
                              {fmtBRL(s.valorReserva)}
                            </div>
                            {s.valorPago > 0 && (
                              <div style={{ color: 'var(--emerald-600)', fontWeight: 700 }}>
                                {fmtBRL(s.valorPago)}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Ação */}
                        <td onClick={e => e.stopPropagation()}>
                          <button
                            className="topbar__icon-btn"
                            title="Ver detalhe"
                            onClick={() => navigate(detailPath)}
                          >
                            <Icon name="eye" size={14} />
                          </button>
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
                  {filtered.length} sinistro{filtered.length !== 1 ? 's' : ''}
                  {' · '}reserva total: <strong style={{ color: 'var(--text-primary)' }}>{fmtBRL(totalReserva)}</strong>
                  {' · '}pago: <strong style={{ color: 'var(--emerald-600)' }}>{fmtBRL(totalPago)}</strong>
                </span>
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
