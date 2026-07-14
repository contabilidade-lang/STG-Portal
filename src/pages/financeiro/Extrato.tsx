import React from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { FinanceiroNav } from './Comissoes'

const days = [
  {
    date: '09/07/2026', entries: 3, exits: 1,
    total: 12340,
    items: [
      { tipo: 'entrada', cat: 'Prêmio', desc: 'Proposta 43 · Stang Distribuidora', val: 17978 },
      { tipo: 'saida', cat: 'Repasse', desc: 'Repasse STG · Proposta 42', val: -14382 },
      { tipo: 'entrada', cat: 'Comissão', desc: 'Comissão Proposta 43 · 25%', val: 4494.5 },
    ],
  },
  {
    date: '05/07/2026', entries: 2, exits: 1,
    total: -6120,
    items: [
      { tipo: 'saida', cat: 'Repasse', desc: 'Repasse STG · Proposta 41', val: -8420 },
      { tipo: 'entrada', cat: 'Prêmio', desc: 'Proposta 41 · Auti Locação', val: 8420 },
    ],
  },
]

const catColors: Record<string, { bg: string; color: string }> = {
  'Prêmio':   { bg: 'var(--stg-navy-50)', color: 'var(--stg-navy-800)' },
  'Comissão': { bg: 'var(--stg-blue-50)', color: 'var(--stg-blue-600)' },
  'Repasse':  { bg: 'var(--coral-50)', color: 'var(--coral-600)' },
  'Estorno':  { bg: 'var(--amber-50)', color: 'var(--amber-600)' },
}

const fmtBRL = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(v))

export default function Extrato() {
  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={['Financeiro', 'Extrato']} actions={
          <button className="btn btn--ghost btn--sm"><Icon name="download" size={14} /> Exportar</button>
        } />
        <FinanceiroNav active="extrato" />

        <div className="page">
          {/* Hero */}
          <div style={{
            borderRadius: '20px', padding: '28px 36px',
            background: 'linear-gradient(135deg, var(--stg-navy-800) 0%, var(--stg-navy-900) 100%)',
            color: '#fff', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '24px',
          }}>
            {[
              { l: 'Saldo consolidado', v: 'R$ 142.680', c: '#fff', big: true },
              { l: 'Entradas (jun)', v: 'R$ 286.412', c: 'var(--stg-blue-400)' },
              { l: 'Saídas (jun)', v: 'R$ 143.732', c: '#ff8080' },
              { l: 'Repasse à STG', v: 'R$ 214.809', c: 'rgba(255,255,255,0.65)' },
            ].map((k, i) => (
              <div key={i} style={{ borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.1)' : 'none', paddingLeft: i > 0 ? '24px' : 0 }}>
                <div style={{ fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.6, fontWeight: 600, marginBottom: '6px' }}>{k.l}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: k.big ? '36px' : '28px', fontWeight: 700, letterSpacing: '-0.025em', color: k.c, fontFeatureSettings: '"tnum"' }}>{k.v}</div>
              </div>
            ))}
          </div>

          {/* Movements by day */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {days.map((day, di) => (
              <div key={di} className="card" style={{ overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{day.date}</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: day.total >= 0 ? 'var(--emerald-600)' : 'var(--coral-600)', fontFeatureSettings: '"tnum"' }}>
                    {day.total >= 0 ? '+' : '−'} {fmtBRL(day.total)}
                  </div>
                </div>
                {day.items.map((item, ii) => (
                  <div key={ii} style={{
                    display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 20px',
                    borderBottom: ii < day.items.length - 1 ? '1px solid var(--border)' : 'none',
                  }}>
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '8px', flexShrink: 0,
                      background: item.tipo === 'entrada' ? 'var(--emerald-50)' : 'var(--coral-50)',
                      color: item.tipo === 'entrada' ? 'var(--emerald-600)' : 'var(--coral-600)',
                      display: 'grid', placeItems: 'center',
                    }}>
                      <Icon name={item.tipo === 'entrada' ? 'arrowDown' : 'arrowUp'} size={16} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: 500 }}>{item.desc}</div>
                      <span style={{
                        display: 'inline-block', marginTop: '3px', padding: '2px 8px', borderRadius: '100px', fontSize: '10.5px', fontWeight: 700,
                        background: catColors[item.cat]?.bg, color: catColors[item.cat]?.color,
                      }}>
                        {item.cat}
                      </span>
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-mono)', fontSize: '15px', fontWeight: 700, fontFeatureSettings: '"tnum"',
                      color: item.tipo === 'entrada' ? 'var(--emerald-600)' : 'var(--coral-600)',
                    }}>
                      {item.tipo === 'entrada' ? '+' : '−'} {fmtBRL(item.val)}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
