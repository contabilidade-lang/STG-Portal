import React from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'

const priorityList = [
  { a: '202815-A', c: 'Auti Locação de Veículos LTDA', prod: 'RCTR-C + RC-DC', vence: '12/07/2026', dias: 3, pr: 8420, tags: ['Retenção alta'] },
  { a: '202810-A', c: 'Rodo BR Logística S.A.', prod: 'Transporte Nacional', vence: '18/07/2026', dias: 9, pr: 28400, tags: ['Boletos em atraso'] },
  { a: '202804-A', c: 'Trans Sul Cargas LTDA', prod: 'RC Ambiental — Transporte', vence: '22/07/2026', dias: 13, pr: 42180, tags: ['Sinistrada'] },
  { a: '202816-A', c: 'Vale Log Transportes', prod: 'RCTR-C', vence: '28/07/2026', dias: 19, pr: 19660, tags: ['Retenção alta'] },
  { a: '202776-A', c: 'Rota Norte Logística LTDA', prod: 'RC Ambiental — Transporte', vence: '02/08/2026', dias: 24, pr: 31900, tags: [] },
]

const tagColors: Record<string, { bg: string; color: string }> = {
  'Retenção alta': { bg: 'var(--emerald-50)', color: 'var(--emerald-700)' },
  'Sinistrada': { bg: 'var(--coral-50)', color: 'var(--coral-700)' },
  'Boletos em atraso': { bg: 'var(--amber-50)', color: 'var(--amber-700)' },
}

const fmtBRL = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)

export default function Renovacoes() {
  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={['Renovações']}
          actions={
            <button className="btn btn--accent btn--sm">
              <Icon name="renewal" size={14} /> Renovar em lote
            </button>
          }
        />

        <div className="page">
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              <div className="eyebrow">Módulo · Renovações</div>
              <h1 className="h-page" style={{ marginTop: '8px' }}>Renovações</h1>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '5px 0 0' }}>
                7 apólices a renovar nos próximos 90 dias
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Prêmio recuperável 90d</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '40px', fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--stg-navy-800)', fontFeatureSettings: '"tnum"' }}>
                R$ 256.960
              </div>
            </div>
          </div>

          {/* Buckets */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
            {[
              { l: 'Vencidas', v: 0, vl: 'R$ 0', c: 'var(--coral-600)', bg: 'var(--coral-50)', border: 'var(--coral-100)', desc: 'Ação urgente — contato imediato' },
              { l: '30 dias', v: 2, vl: 'R$ 36.820', c: 'var(--amber-600)', bg: 'var(--amber-50)', border: 'var(--amber-100)', desc: 'Enviar proposta de renovação' },
              { l: '60 dias', v: 3, vl: 'R$ 87.740', c: 'var(--amber-500)', bg: 'var(--amber-50)', border: 'var(--amber-100)', desc: 'Preparar documentação' },
              { l: '90 dias', v: 2, vl: 'R$ 132.400', c: 'var(--stg-navy-800)', bg: 'var(--stg-navy-50)', border: 'var(--stg-navy-100)', desc: 'Agendar contato com o segurado' },
            ].map((b, i) => (
              <div key={i} style={{ background: b.bg, border: `1px solid ${b.border}`, borderRadius: '14px', padding: '20px 22px' }}>
                <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: b.c, fontWeight: 700 }}>{b.l}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '42px', fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1, color: b.c, marginTop: '4px', fontFeatureSettings: '"tnum"' }}>
                  {b.v}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: b.c, marginTop: '4px', fontFeatureSettings: '"tnum"' }}>{b.vl}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.4 }}>{b.desc}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '20px', flex: 1 }}>
            {/* Priority list */}
            <div className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '20px 24px 14px', borderBottom: '1px solid var(--border)' }}>
                <div className="card__label">Lista de prioridade</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, letterSpacing: '-0.01em' }}>
                  Apólices que precisam de ação
                </div>
              </div>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {priorityList.map((p, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    padding: '14px 24px',
                    borderBottom: i < priorityList.length - 1 ? '1px solid var(--border)' : 'none',
                  }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '10px',
                      background: p.dias <= 7 ? 'var(--coral-50)' : 'var(--stg-navy-50)',
                      color: p.dias <= 7 ? 'var(--coral-600)' : 'var(--stg-navy-800)',
                      display: 'grid', placeItems: 'center', flexShrink: 0,
                      fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700,
                    }}>
                      {p.dias}d
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.c}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '1px' }}>{p.prod} · Vence {p.vence}</div>
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        {p.tags.map((tag, ti) => (
                          <span key={ti} style={{
                            display: 'inline-block', padding: '2px 8px', borderRadius: '100px',
                            fontSize: '10.5px', fontWeight: 700,
                            background: tagColors[tag]?.bg, color: tagColors[tag]?.color,
                          }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, fontFeatureSettings: '"tnum"' }}>{fmtBRL(p.pr)}</div>
                      <button className="btn btn--primary btn--sm" style={{ marginTop: '6px', fontSize: '11px' }}>Renovar</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Retention rates + Lote */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="card" style={{ padding: '20px 24px' }}>
                <div className="card__label">Taxa de retenção histórica</div>
                {[
                  { p: 'RC Ambiental', v: 88 },
                  { p: 'Transportes', v: 82 },
                  { p: 'Vida & AP', v: 75 },
                ].map((r, i) => (
                  <div key={i} style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 500 }}>{r.p}</span>
                      <span style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: r.v >= 80 ? 'var(--emerald-600)' : 'var(--amber-600)' }}>{r.v}%</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--gray-100)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${r.v}%`, background: r.v >= 80 ? 'var(--emerald-500)' : 'var(--amber-500)', borderRadius: '3px' }} />
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                borderRadius: '14px', padding: '24px',
                background: 'linear-gradient(135deg, var(--stg-navy-800) 0%, var(--stg-blue-700) 100%)',
                color: '#fff',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(255,255,255,0.15)', display: 'grid', placeItems: 'center' }}>
                    <Icon name="sparkle" size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.7, fontWeight: 600 }}>Assistente</div>
                    <div style={{ fontSize: '16px', fontWeight: 700, letterSpacing: '-0.01em' }}>Renovar em lote</div>
                  </div>
                </div>
                <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.5, margin: '0 0 16px' }}>
                  Gera automaticamente N propostas de renovação para as apólices selecionadas, pré-populadas com os dados atuais.
                </p>
                <button style={{
                  width: '100%', padding: '12px', borderRadius: '10px',
                  background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)',
                  color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                }}>
                  <Icon name="sparkle" size={15} /> Gerar renovações em lote
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
