import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'

const rows = [
  { n: '20281', c: 'Stang Distribuidora de Petróleo LTDA', p: 'RC Ambiental — Transporte', prop: '43', st: 'Emitida', stc: 'sage', d: '27/06/2026', v: 17978 },
  { n: '20280', c: 'Auti Locação de Veículos LTDA', p: 'Transportes · RCTR-C + RC-DC', prop: '', st: 'Cotação calculada', stc: 'amber', d: '25/06/2026', v: 8420 },
  { n: '20277', c: 'Stang Distribuidora de Petróleo LTDA', p: 'RC Ambiental — Transporte', prop: '', st: 'Cotação calculada', stc: 'amber', d: '20/06/2026', v: 16220 },
  { n: '20272', c: 'Rodo BR Logística S.A.', p: 'Transportes · Transporte Nacional', prop: '', st: 'Liberado p/ emissão', stc: 'navy', d: '18/06/2026', v: 28400 },
  { n: '20269', c: 'Trans Sul Cargas LTDA', p: 'RC Ambiental — Transporte', prop: '', st: 'Em análise', stc: 'amber', d: '18/06/2026', v: 42180, warn: 'Subscrição' },
  { n: '20268', c: 'Nordeste Transportes LTDA', p: 'RC Ambiental — Transporte', prop: '33', st: 'Emitida', stc: 'sage', d: '15/06/2026', v: 22890 },
  { n: '20267', c: 'Vale Log Transportes LTDA', p: 'Transportes · RCTR-C + RC-DC', prop: '32', st: 'Emitida', stc: 'sage', d: '14/06/2026', v: 19660 },
  { n: '20266', c: 'Rota Norte Logística LTDA', p: 'RC Ambiental — Transporte', prop: '', st: 'Em análise', stc: 'amber', d: '12/06/2026', v: 31900 },
  { n: '20265', c: 'Interior Cargas S.A.', p: 'Transportes · Transporte Nacional', prop: '', st: 'Risco declinado', stc: 'terra', d: '07/06/2026', v: 0 },
  { n: '20264', c: 'Intact Corretores e Agentes LTDA', p: 'RC Ambiental — Transporte', prop: '', st: 'Liberado p/ emissão', stc: 'navy', d: '07/06/2026', v: 12400 },
]

const fmtBRL = (v: number) => v > 0 ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v) : '—'

export default function Cotacoes() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState(0)

  const statusFilters = [
    { l: 'Todas', v: '162' },
    { l: 'Em análise', v: '8' },
    { l: 'Liberadas', v: '4' },
    { l: 'Emitidas', v: '142' },
    { l: 'Declinadas', v: '8' },
  ]

  const filtered = rows.filter(r => {
    const q = search.toLowerCase()
    return !q || r.c.toLowerCase().includes(q) || r.n.includes(q) || r.p.toLowerCase().includes(q)
  })

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={['Cotações']}
          actions={
            <>
              <button className="btn btn--ghost btn--sm"><Icon name="download" size={14} /> Exportar</button>
              <button className="btn btn--accent btn--sm" onClick={() => navigate('/cotacoes/nova')}>
                <Icon name="plus" size={14} /> Nova cotação
              </button>
            </>
          }
        />

        <div className="page">
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '24px' }}>
            <div>
              <div className="eyebrow">Módulo · Cotações</div>
              <h1 className="h-page" style={{ marginTop: '8px' }}>Cotações</h1>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '5px 0 0' }}>
                162 cotações · 24 aguardando ação · última atualização há 4 min
              </p>
            </div>

            {/* Stats segmented */}
            <div style={{ display: 'flex', background: '#fff', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', flexShrink: 0 }}>
              {statusFilters.map((s, i) => (
                <div
                  key={i}
                  onClick={() => setActiveFilter(i)}
                  style={{
                    padding: '10px 18px',
                    borderRight: i < statusFilters.length - 1 ? '1px solid var(--border)' : 'none',
                    background: activeFilter === i ? 'var(--stg-navy-900)' : 'transparent',
                    color: activeFilter === i ? '#fff' : 'var(--text-primary)',
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.65, fontWeight: 600 }}>{s.l}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', lineHeight: 1, marginTop: '2px', letterSpacing: '-0.01em', fontFeatureSettings: '"tnum"' }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Filter bar */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Icon name="search" size={14} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por número, cliente, CNPJ ou proposta…"
                className="field__input"
                style={{ paddingLeft: '38px' }}
              />
            </div>
            <button className="btn btn--ghost btn--sm">
              <Icon name="package" size={13} /> Todos os produtos <Icon name="chevronDown" size={11} />
            </button>
            <button className="btn btn--ghost btn--sm">
              <Icon name="calendar" size={13} /> Últimos 30 dias <Icon name="chevronDown" size={11} />
            </button>
            <button className="btn btn--ghost btn--sm">
              <Icon name="filter" size={13} /> Filtros
              <span style={{ background: 'var(--stg-blue-500)', color: '#fff', fontSize: '10px', padding: '1px 6px', borderRadius: '100px', fontWeight: 700 }}>2</span>
            </button>
          </div>

          {/* Table */}
          <div style={{ flex: 1, background: '#fff', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>
            <table className="table" style={{ minWidth: '900px' }}>
              <thead>
                <tr>
                  <th style={{ width: '100px' }}>Nº Cotação</th>
                  <th>Cliente</th>
                  <th>Produto</th>
                  <th style={{ width: '90px' }}>Proposta</th>
                  <th style={{ width: '170px' }}>Status</th>
                  <th style={{ width: '110px' }}>Criado em</th>
                  <th style={{ width: '130px', textAlign: 'right' }}>Prêmio</th>
                  <th style={{ width: '110px' }}></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={i} style={{ cursor: 'pointer' }} onClick={() => r.prop ? navigate(`/proposta/${r.prop}`) : navigate('/cotacoes/nova')}>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 600, color: 'var(--stg-navy-800)' }}>
                        #{r.n}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500, maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.c}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{r.p}</td>
                    <td>
                      {r.prop
                        ? <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 600, color: 'var(--stg-navy-800)' }}>P{r.prop}</span>
                        : <span style={{ color: 'var(--text-muted)' }}>—</span>
                      }
                    </td>
                    <td>
                      <span className={`badge badge--${r.stc}`}>
                        <span className="badge__dot" />
                        {r.st}
                      </span>
                      {r.warn && (
                        <div style={{ fontSize: '10.5px', color: 'var(--amber-600)', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Icon name="warning" size={11} /> {r.warn}
                        </div>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{r.d}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontFeatureSettings: '"tnum"', fontWeight: 600, fontSize: '13.5px' }}>
                      {fmtBRL(r.v)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                        <button
                          className="topbar__icon-btn"
                          title="Ver detalhes"
                          onClick={e => { e.stopPropagation(); navigate(`/cotacoes/${r.n}`) }}
                        >
                          <Icon name="eye" size={14} />
                        </button>
                        <button className="topbar__icon-btn" title="Baixar" onClick={e => e.stopPropagation()}>
                          <Icon name="download" size={14} />
                        </button>
                        <button className="topbar__icon-btn" title="Mais ações" onClick={e => e.stopPropagation()}>
                          <Icon name="more" size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--gray-50)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Mostrando {filtered.length} de 162 cotações
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="btn btn--ghost btn--sm"><Icon name="chevronLeft" size={14} /></button>
                {[1, 2, 3, '...', 11].map((p, i) => (
                  <button key={i} className="btn btn--ghost btn--sm" style={{
                    background: p === 1 ? 'var(--stg-navy-800)' : 'transparent',
                    color: p === 1 ? '#fff' : 'var(--text-secondary)',
                    border: p === 1 ? 'none' : '1px solid var(--border)',
                  }}>
                    {p}
                  </button>
                ))}
                <button className="btn btn--ghost btn--sm"><Icon name="chevronRight" size={14} /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
