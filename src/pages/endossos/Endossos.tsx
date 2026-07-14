import React, { useState } from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'

const TIPOS = [
  { icon: 'trend' as const, label: 'Alteração de LMI/LMG', count: 8 },
  { icon: 'shield' as const, label: 'Inclusão/exclusão de coberturas', count: 3 },
  { icon: 'building' as const, label: 'Alteração de dados do segurado', count: 5 },
  { icon: 'calendar' as const, label: 'Alteração de vigência', count: 2 },
  { icon: 'money' as const, label: 'Alteração de forma de pagamento', count: 4 },
  { icon: 'commission' as const, label: 'Cobrança adicional / restituição', count: 1 },
  { icon: 'x' as const, label: 'Cancelamento parcial', count: 2 },
]

const rows = [
  { n: 'E4210', a: '202816-A', c: 'Stang Distribuidora de Petróleo', tipo: 'Alteração de LMI/LMG', st: 'Emitido', stc: 'sage', d: '04/07/2026', impacto: 840 },
  { n: 'E4209', a: '202804-A', c: 'Trans Sul Cargas LTDA', tipo: 'Inclusão de cobertura', st: 'Em análise', stc: 'amber', d: '02/07/2026', impacto: 1200 },
  { n: 'E4208', a: '202762-A', c: 'Interior Cargas S.A.', tipo: 'Alteração de dados do segurado', st: 'Solicitado', stc: 'navy', d: '29/06/2026', impacto: 0 },
  { n: 'E4207', a: '202798-A', c: 'Vale Log Transportes LTDA', tipo: 'Alteração de vigência', st: 'Emitido', stc: 'sage', d: '28/06/2026', impacto: -320 },
  { n: 'E4206', a: '202810-A', c: 'Rodo BR Logística S.A.', tipo: 'Alteração de forma de pagamento', st: 'Recusado', stc: 'terra', d: '25/06/2026', impacto: 0 },
  { n: 'E4205', a: '202791-A', c: 'Nordeste Transportes LTDA', tipo: 'Cobrança adicional', st: 'Emitido', stc: 'sage', d: '22/06/2026', impacto: 580 },
]

const fmtBRL = (v: number) => {
  const abs = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(v))
  if (v > 0) return `+${abs}`
  if (v < 0) return `−${abs.replace('-', '')}`
  return 'R$ 0,00'
}

export default function Endossos() {
  const [selectedTipo, setSelectedTipo] = useState<number | null>(null)
  const [filterIdx, setFilterIdx] = useState(0)

  const filters = ['Todos', 'Solicitado', 'Em análise', 'Emitido', 'Recusado']

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={['Endossos']}
          actions={
            <button className="btn btn--accent btn--sm">
              <Icon name="plus" size={14} /> Solicitar endosso
            </button>
          }
        />

        <div className="page" style={{ flexDirection: 'row', gap: 0, padding: 0, overflow: 'hidden' }}>
          {/* Sidebar interna */}
          <div style={{
            width: '300px', flexShrink: 0,
            borderRight: '1px solid var(--border)',
            background: '#fff',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
          }}>
            <div style={{ padding: '24px 20px 16px', borderBottom: '1px solid var(--border)' }}>
              <div className="eyebrow">Tipos de endosso</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, margin: '6px 0 0', letterSpacing: '-0.01em' }}>
                7 tipos disponíveis
              </h2>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
              {TIPOS.map((t, i) => (
                <div
                  key={i}
                  onClick={() => setSelectedTipo(selectedTipo === i ? null : i)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '12px 20px', cursor: 'pointer',
                    background: selectedTipo === i ? 'var(--stg-navy-50)' : 'transparent',
                    borderLeft: selectedTipo === i ? '3px solid var(--stg-blue-500)' : '3px solid transparent',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{
                    width: '34px', height: '34px', borderRadius: '8px',
                    background: selectedTipo === i ? 'var(--stg-navy-100)' : 'var(--gray-100)',
                    color: selectedTipo === i ? 'var(--stg-navy-800)' : 'var(--text-muted)',
                    display: 'grid', placeItems: 'center', flexShrink: 0,
                  }}>
                    <Icon name={t.icon} size={15} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: selectedTipo === i ? 600 : 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t.label}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '1px' }}>{t.count} em 2026</div>
                  </div>
                  <Icon name="chevronRight" size={13} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                </div>
              ))}
            </div>
          </div>

          {/* Main area */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '24px 32px 16px', borderBottom: '1px solid var(--border)', background: '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <div>
                  <div className="eyebrow">Módulo · Endossos</div>
                  <h1 className="h-page" style={{ marginTop: '8px' }}>Endossos</h1>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                    25 endossos · 8 emitidos · 12 em análise
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '3px', background: 'var(--gray-100)', padding: '3px', borderRadius: '10px', marginTop: '16px', width: 'fit-content' }}>
                {filters.map((f, i) => (
                  <button key={i} onClick={() => setFilterIdx(i)} style={{
                    padding: '6px 14px', fontSize: '12.5px', border: 0, borderRadius: '7px',
                    background: filterIdx === i ? '#fff' : 'transparent',
                    color: filterIdx === i ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: filterIdx === i ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit',
                    boxShadow: filterIdx === i ? 'var(--shadow-sm)' : 'none',
                  }}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '0' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>Nº</th>
                    <th style={{ width: '110px' }}>Apólice</th>
                    <th>Cliente</th>
                    <th>Tipo</th>
                    <th style={{ width: '150px' }}>Status</th>
                    <th style={{ width: '110px' }}>Solicitado em</th>
                    <th style={{ width: '150px', textAlign: 'right' }}>Impacto no prêmio</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} style={{ cursor: 'pointer' }}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--stg-navy-800)' }}>{r.n}</span>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--text-secondary)' }}>{r.a}</td>
                      <td style={{ fontWeight: 500, maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.c}</td>
                      <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{r.tipo}</td>
                      <td>
                        <span className={`badge badge--${r.stc}`}>
                          <span className="badge__dot" />{r.st}
                        </span>
                      </td>
                      <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{r.d}</td>
                      <td style={{ textAlign: 'right' }}>
                        <span style={{
                          fontFamily: 'var(--font-mono)', fontSize: '13.5px', fontWeight: 700,
                          color: r.impacto > 0 ? 'var(--emerald-600)' : r.impacto < 0 ? 'var(--coral-600)' : 'var(--text-muted)',
                          fontFeatureSettings: '"tnum"',
                        }}>
                          {fmtBRL(r.impacto)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
