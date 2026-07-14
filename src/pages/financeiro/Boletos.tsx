import React, { useState } from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { FinanceiroNav } from './Comissoes'

const rows = [
  { n: 'BOL-8841', ap: '202816-A', cli: 'Stang Distribuidora de Petróleo LTDA', venc: '05/07/2026', atraso: 4, val: 4494.5, st: 'Vencido', stc: 'terra' },
  { n: 'BOL-8840', ap: '202815-A', cli: 'Auti Locação de Veículos LTDA', venc: '05/07/2026', atraso: 4, val: 1852.4, st: 'Vencido', stc: 'terra' },
  { n: 'BOL-8835', ap: '202810-A', cli: 'Rodo BR Logística S.A.', venc: '10/07/2026', atraso: -1, val: 7100, st: 'A vencer', stc: 'amber' },
  { n: 'BOL-8830', ap: '202804-A', cli: 'Trans Sul Cargas LTDA', venc: '15/07/2026', atraso: -6, val: 10545, st: 'A vencer', stc: 'amber' },
  { n: 'BOL-8820', ap: '202798-A', cli: 'Vale Log Transportes LTDA', venc: '20/07/2026', atraso: -11, val: 4325.2, st: 'A vencer', stc: 'navy' },
  { n: 'BOL-8810', ap: '202791-A', cli: 'Nordeste Transportes LTDA', venc: '01/06/2026', atraso: 38, val: 5722.5, st: 'Pago', stc: 'sage' },
]

const fmtBRL = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)

export default function Boletos() {
  const [selected, setSelected] = useState<number[]>([])

  const toggleSelect = (i: number) => setSelected(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i])

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={['Financeiro', 'Boletos']} actions={
          <>
            {selected.length > 0 && (
              <button className="btn btn--ghost btn--sm">
                <Icon name="copy" size={13} /> 2ª via ({selected.length})
              </button>
            )}
            <button className="btn btn--ghost btn--sm"><Icon name="download" size={14} /> Exportar</button>
          </>
        } />
        <FinanceiroNav active="boletos" />

        <div className="page">
          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {[
              { l: 'Vencidos', v: '12', sub: 'R$ 42.180 em atraso', c: 'var(--coral-600)', bg: '#fff', border: 'var(--coral-100)', bcLeft: 'var(--coral-600)' },
              { l: 'A vencer 7 dias', v: '8', sub: 'R$ 28.420', c: 'var(--amber-600)', bg: '#fff', border: 'var(--border)', bcLeft: 'var(--amber-500)' },
              { l: 'A vencer 30 dias', v: '34', sub: 'R$ 142.600', c: 'var(--stg-navy-800)', bg: '#fff', border: 'var(--border)', bcLeft: 'var(--stg-navy-800)' },
              { l: 'Pagos em junho', v: '42', sub: '91% adimplência', c: 'var(--emerald-600)', bg: '#fff', border: 'var(--border)', bcLeft: 'var(--emerald-500)' },
            ].map((k, i) => (
              <div key={i} className="kpi" style={{ borderLeft: `3px solid ${k.bcLeft}` }}>
                <div className="kpi__label">{k.l}</div>
                <div className="kpi__value" style={{ color: k.c, fontSize: '36px' }}>{k.v}</div>
                <div className="kpi__foot" style={{ marginTop: '4px' }}>{k.sub}</div>
              </div>
            ))}
          </div>

          {/* Table */}
          <div style={{ flex: 1, background: '#fff', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                    <input type="checkbox" onChange={() => {}} />
                  </th>
                  <th style={{ width: '110px' }}>Nº Boleto</th>
                  <th style={{ width: '110px' }}>Apólice</th>
                  <th>Cliente</th>
                  <th style={{ width: '110px' }}>Vencimento</th>
                  <th style={{ width: '120px' }}>Atraso</th>
                  <th style={{ width: '130px', textAlign: 'right' }}>Valor</th>
                  <th style={{ width: '140px' }}>Status</th>
                  <th style={{ width: '100px' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td>
                      <input type="checkbox" checked={selected.includes(i)} onChange={() => toggleSelect(i)} />
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--stg-navy-800)', fontWeight: 600 }}>{r.n}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--text-secondary)' }}>{r.ap}</td>
                    <td style={{ fontWeight: 500, fontSize: '13px' }}>{r.cli}</td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{r.venc}</td>
                    <td>
                      {r.atraso > 0 && (
                        <span className="badge badge--coral" style={{ fontSize: '11px' }}>
                          {r.atraso} dias em atraso
                        </span>
                      )}
                      {r.atraso < 0 && (
                        <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                          {Math.abs(r.atraso)}d restantes
                        </span>
                      )}
                      {r.atraso === 0 && <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '13.5px', fontFeatureSettings: '"tnum"' }}>
                      {fmtBRL(r.val)}
                    </td>
                    <td>
                      <span className={`badge badge--${r.stc}`}>
                        <span className="badge__dot" />{r.st}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="topbar__icon-btn" title="2ª via"><Icon name="copy" size={13} /></button>
                        <button className="topbar__icon-btn" title="Reenviar por e-mail"><Icon name="mail" size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
