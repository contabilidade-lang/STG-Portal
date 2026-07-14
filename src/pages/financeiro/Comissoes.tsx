import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'

const production = [28, 34, 29, 41, 38, 52, 48, 45, 56, 62, 58, 71]
const months = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun']
const maxP = Math.max(...production)

const comissoes = [
  { ap: '202816-A', cli: 'Stang Distribuidora', pr: 17978, pct: 25, val: 4494.5, st: 'A liquidar', stc: 'amber' },
  { ap: '202815-A', cli: 'Auti Locação', pr: 8420, pct: 22, val: 1852.4, st: 'A liquidar', stc: 'amber' },
  { ap: '202810-A', cli: 'Rodo BR Logística', pr: 28400, pct: 25, val: 7100, st: 'A liquidar', stc: 'amber' },
  { ap: '202804-A', cli: 'Trans Sul Cargas', pr: 42180, pct: 25, val: 10545, st: 'Liquidada', stc: 'sage' },
  { ap: '202798-A', cli: 'Vale Log Transportes', pr: 19660, pct: 22, val: 4325.2, st: 'Liquidada', stc: 'sage' },
  { ap: '202791-A', cli: 'Nordeste Transportes', pr: 22890, pct: 25, val: 5722.5, st: 'Liquidada', stc: 'sage' },
]

const fmtBRL = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)

function FinanceiroNav({ active }: { active: string }) {
  const navigate = useNavigate()
  const tabs = [
    { k: 'comissoes', l: 'Comissões', path: '/financeiro/comissoes' },
    { k: 'boletos', l: 'Boletos', path: '/financeiro/boletos' },
    { k: 'extrato', l: 'Extrato', path: '/financeiro/extrato' },
    { k: 'relatorios', l: 'Relatórios', path: '/financeiro/relatorios' },
  ]
  return (
    <div style={{ display: 'flex', gap: '0', borderBottom: '1px solid var(--border)', background: '#fff', padding: '0 40px' }}>
      {tabs.map(t => (
        <button key={t.k} onClick={() => navigate(t.path)} style={{
          padding: '14px 20px', fontSize: '14px', fontWeight: active === t.k ? 600 : 500,
          border: 0, background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
          color: active === t.k ? 'var(--stg-blue-500)' : 'var(--text-secondary)',
          borderBottom: active === t.k ? '2px solid var(--stg-blue-500)' : '2px solid transparent',
          transition: 'all 0.15s', marginBottom: '-1px', display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          {t.l}
          {t.k === 'boletos' && <span style={{ background: 'var(--coral-600)', color: '#fff', borderRadius: '100px', fontSize: '10px', fontWeight: 700, padding: '1px 6px' }}>12</span>}
        </button>
      ))}
    </div>
  )
}

export { FinanceiroNav }

export default function Comissoes() {
  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={['Financeiro', 'Comissões']} actions={
          <button className="btn btn--ghost btn--sm"><Icon name="download" size={14} /> Exportar</button>
        } />
        <FinanceiroNav active="comissoes" />

        <div className="page">
          {/* Hero card */}
          <div style={{
            borderRadius: '20px', padding: '32px 40px',
            background: 'linear-gradient(135deg, var(--stg-navy-800) 0%, var(--stg-navy-900) 100%)',
            color: '#fff', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '32px',
          }}>
            <div>
              <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.6, fontWeight: 600, marginBottom: '8px' }}>A receber</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '48px', fontWeight: 700, letterSpacing: '-0.03em', fontFeatureSettings: '"tnum"' }}>
                <span style={{ fontSize: '22px', opacity: 0.7, verticalAlign: '8px', marginRight: '4px' }}>R$</span>
                71.603
              </div>
              <div style={{ fontSize: '13px', opacity: 0.65, marginTop: '6px' }}>Próxima liquidação em <strong style={{ opacity: 1 }}>15/07/2026</strong></div>
            </div>
            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '32px' }}>
              <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.6, fontWeight: 600, marginBottom: '8px' }}>Apuradas no mês</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '40px', fontWeight: 700, letterSpacing: '-0.03em', fontFeatureSettings: '"tnum"' }}>R$ 34.039</div>
              <div style={{ fontSize: '13px', opacity: 0.65, marginTop: '6px' }}>6 comissões · média R$ 5.673</div>
            </div>
            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '32px' }}>
              <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.6, fontWeight: 600, marginBottom: '8px' }}>Projeção 3 meses</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '40px', fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--stg-blue-400)', fontFeatureSettings: '"tnum"' }}>R$ 187.200</div>
              <div style={{ fontSize: '13px', opacity: 0.65, marginTop: '6px' }}>Baseado na produção atual</div>
            </div>
          </div>

          {/* Chart + table */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', flex: 1 }}>
            {/* Chart */}
            <div className="card" style={{ padding: '24px 28px' }}>
              <div className="card__label">Evolução das comissões · 12 meses</div>
              <div style={{ height: '180px', display: 'flex', alignItems: 'flex-end', gap: '8px', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
                  {[0, 1, 2, 3].map(i => <div key={i} style={{ borderTop: '1px dashed var(--border)' }} />)}
                </div>
                {production.map((v, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                    <div style={{
                      width: '100%', height: `${(v / maxP) * 100}%`,
                      background: i === production.length - 1 ? 'var(--stg-blue-500)' : 'var(--stg-navy-800)',
                      borderRadius: '5px 5px 0 0', minHeight: '4px',
                    }} />
                    <div style={{ fontSize: '9px', marginTop: '4px', color: 'var(--text-muted)', fontWeight: i === production.length - 1 ? 700 : 400 }}>
                      {months[i]}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="card" style={{ padding: '24px 28px' }}>
              <div className="card__label">Comissões apuradas · junho 2026</div>
              <table className="table" style={{ marginTop: '8px' }}>
                <thead>
                  <tr>
                    <th>Apólice</th>
                    <th>Cliente</th>
                    <th style={{ textAlign: 'right' }}>%</th>
                    <th style={{ textAlign: 'right' }}>Valor</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {comissoes.map((c, i) => (
                    <tr key={i}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--stg-navy-800)', fontWeight: 600 }}>{c.ap}</td>
                      <td style={{ fontSize: '12.5px', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.cli}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}>{c.pct}%</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '12.5px', fontFeatureSettings: '"tnum"' }}>{fmtBRL(c.val)}</td>
                      <td><span className={`badge badge--${c.stc}`} style={{ fontSize: '10px' }}>{c.st}</span></td>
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
