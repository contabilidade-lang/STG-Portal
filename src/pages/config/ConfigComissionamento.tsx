import React from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { ConfigNav } from './ConfigPerfil'

const produtos = [
  { p: 'RC Ambiental — Transporte', pct: 25, apolices: 18, geracao: 'R$ 142.680', c: 'var(--stg-navy-800)' },
  { p: 'Transportes · RCTR-C', pct: 22, apolices: 12, geracao: 'R$ 68.420', c: 'var(--stg-blue-500)' },
  { p: 'Transportes · RC-DC', pct: 20, apolices: 8, geracao: 'R$ 39.800', c: 'var(--stg-blue-500)' },
  { p: 'Transporte Nacional', pct: 22, apolices: 5, geracao: 'R$ 28.400', c: 'var(--stg-blue-500)' },
  { p: 'Vida Individual', pct: 30, apolices: 3, geracao: 'R$ 21.600', c: 'var(--emerald-600)' },
  { p: 'AP Individual', pct: 28, apolices: 2, geracao: 'R$ 13.980', c: 'var(--emerald-600)' },
]

const bonusFaixas = [
  { l: 'Faixa Bronze', min: 'R$ 0', max: 'R$ 100k', bonus: '0%', active: false },
  { l: 'Faixa Prata', min: 'R$ 100k', max: 'R$ 250k', bonus: '+1,5%', active: false },
  { l: 'Faixa Ouro', min: 'R$ 250k', max: 'R$ 500k', bonus: '+2,5%', active: true },
  { l: 'Faixa Diamante', min: 'R$ 500k+', max: '—', bonus: '+4%', active: false },
]

export default function ConfigComissionamento() {
  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={['Configurações', 'Comissionamento']} />

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          <ConfigNav />

          <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Info banner */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '14px 18px',
              background: 'var(--stg-blue-50)', border: '1px solid var(--stg-blue-100)',
              borderRadius: '10px',
            }}>
              <Icon name="warning" size={16} style={{ color: 'var(--stg-blue-600)', flexShrink: 0 }} />
              <span style={{ fontSize: '13.5px', color: 'var(--stg-blue-700)' }}>
                Alterações no comissionamento só valem para <strong>novas apólices</strong> emitidas após a mudança.
              </span>
            </div>

            {/* Regras por produto */}
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="card__label" style={{ margin: 0 }}>Comissão por produto</div>
              </div>
              <table className="table">
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th style={{ width: '100px', textAlign: 'center' }}>Comissão</th>
                    <th style={{ width: '130px', textAlign: 'right' }}>Apólices ativas</th>
                    <th style={{ width: '160px', textAlign: 'right' }}>Geração/mês</th>
                    <th style={{ width: '100px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {produtos.map((p, i) => (
                    <tr key={i}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: p.c, flexShrink: 0 }} />
                          <span style={{ fontWeight: 500, fontSize: '13.5px' }}>{p.p}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: p.c, letterSpacing: '-0.02em' }}>{p.pct}%</span>
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontFeatureSettings: '"tnum"', color: 'var(--text-secondary)' }}>{p.apolices}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontFeatureSettings: '"tnum"', fontWeight: 600 }}>{p.geracao}</td>
                      <td>
                        <button className="btn btn--ghost btn--sm" style={{ fontSize: '11.5px' }}>
                          <Icon name="edit" size={12} /> Ajustar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bônus por produção */}
            <div className="card" style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <div className="card__label" style={{ margin: 0 }}>Bônus por produção</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px' }}>Baseado na produção mensal acumulada</div>
                </div>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '7px 14px', background: 'var(--emerald-50)', border: '1px solid var(--emerald-100)',
                  borderRadius: '100px', color: 'var(--emerald-700)', fontSize: '13px', fontWeight: 600,
                }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--emerald-500)' }} />
                  Ativo
                </div>
              </div>

              {/* Progress */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Produção acumulada em julho</span>
                  <span style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'var(--font-mono)', fontFeatureSettings: '"tnum"' }}>R$ 286.412 / R$ 500.000</span>
                </div>
                <div style={{ height: '8px', background: 'var(--gray-100)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '57%', background: 'linear-gradient(90deg, var(--stg-navy-800), var(--stg-blue-500))', borderRadius: '4px' }} />
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>57% para a Faixa Diamante (+4%)</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                {bonusFaixas.map((f, i) => (
                  <div key={i} style={{
                    padding: '16px 18px', borderRadius: '12px', border: '1px solid',
                    borderColor: f.active ? 'var(--stg-blue-500)' : 'var(--border)',
                    background: f.active ? 'var(--stg-blue-50)' : '#fff',
                    position: 'relative',
                  }}>
                    {f.active && (
                      <div style={{
                        position: 'absolute', top: '-10px', left: '14px',
                        background: 'var(--stg-blue-500)', color: '#fff',
                        fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '100px',
                        letterSpacing: '0.1em', textTransform: 'uppercase',
                      }}>
                        Faixa atual
                      </div>
                    )}
                    <div style={{ fontSize: '11px', fontWeight: 700, color: f.active ? 'var(--stg-blue-600)' : 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
                      {f.l}
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 700, color: f.active ? 'var(--stg-blue-600)' : 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                      {f.bonus}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                      {f.min} → {f.max}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
