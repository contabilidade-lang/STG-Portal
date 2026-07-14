import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useAuth } from '../../contexts/AuthContext'
import { IfCan } from '../../components/auth/IfCan'
import DashboardCorretor from './DashboardCorretor'

const fmt = (v: number) => new Intl.NumberFormat('pt-BR').format(v)
const fmtBRL = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)

const production = [42, 58, 51, 72, 68, 84, 96, 88, 112, 128, 118, 142]
const months = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun']
const maxP = Math.max(...production)

const activities = [
  { t: '10:42', icon: 'verified' as const, cor: 'sage', txt: <><strong>Proposta 43</strong> foi emitida como apólice</>, sub: 'Stang Distribuidora · RC Ambiental' },
  { t: '09:58', icon: 'sparkle' as const, cor: 'amber', txt: <><strong>Cotação #20281</strong> foi calculada</>, sub: 'Prêmio estimado R$ 17.978,11' },
  { t: '09:14', icon: 'alert' as const, cor: 'terra', txt: <><strong>Boleto #4429</strong> venceu ontem</>, sub: 'Auti Locação · R$ 3.842,00' },
  { t: '08:30', icon: 'endorsement' as const, cor: 'navy', txt: <><strong>Endosso solicitado</strong> na apólice 202816</>, sub: 'Alteração de LMI' },
  { t: 'Ontem', icon: 'commission' as const, cor: 'amber', txt: <><strong>Comissão apurada</strong> · R$ 4.494,52</>, sub: 'Proposta 43 · 25%' },
]

const colorMap: Record<string, { bg: string; fg: string }> = {
  sage:  { bg: 'var(--emerald-50)',  fg: 'var(--emerald-600)' },
  amber: { bg: 'var(--stg-blue-50)', fg: 'var(--stg-blue-600)' },
  terra: { bg: 'var(--coral-50)',    fg: 'var(--coral-600)' },
  navy:  { bg: 'var(--stg-navy-50)', fg: 'var(--stg-navy-700)' },
}

const renewals = [
  { c: 'Rodo BR Logística',  d: '12/07', p: 28400 },
  { c: 'Trans Sul Cargas',   d: '18/07', p: 42180 },
  { c: 'Vale Log',           d: '22/07', p: 19660 },
  { c: 'Nordeste Transp.',   d: '28/07', p: 31900 },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const firstName = user?.name?.split(' ')[0] || 'Corretor'
  const isCorretor = user?.role === 'corretor'

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={['Dashboard']}
          actions={
            <>
              <button className="btn btn--ghost btn--sm">
                <Icon name="calendar" size={14} /> Últimos 30 dias
              </button>
              <button className="btn btn--accent btn--sm" onClick={() => navigate('/cotacoes/nova')}>
                <Icon name="plus" size={14} /> Nova cotação
              </button>
            </>
          }
        />

        <div className="page">
          {/* Painel Meu Dia — exclusivo do corretor */}
          {isCorretor && <DashboardCorretor />}

          {/* Dashboard genérico — backoffice/admin */}
          {!isCorretor && <>
          {/* Header */}
          <div>
            <div className="eyebrow">Terça-feira, 09 de julho · 2026</div>
            <h1 className="h-page" style={{ marginTop: '6px' }}>
              Bom dia, <span style={{ color: 'var(--stg-blue-500)' }}>{firstName}</span>.
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: '5px 0 0' }}>
              Você tem <strong style={{ color: 'var(--text-primary)' }}>4 cotações</strong> aguardando ação e{' '}
              <strong style={{ color: 'var(--coral-600)' }}>7 renovações</strong> nos próximos 30 dias.
            </p>
            {/* ── Critério de aceite FASE 1: badge de permissão ─────────────── */}
            <IfCan perm="sinistro.aprovar">
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                marginTop: '10px', padding: '4px 12px', borderRadius: '20px',
                background: 'var(--emerald-50)', color: 'var(--emerald-600)',
                fontSize: '12px', fontWeight: 600, border: '1px solid var(--emerald-200)',
              }}>
                ✓ Você pode aprovar sinistros
              </span>
            </IfCan>
          </div>

          {/* KPI Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
            <div className="kpi">
              <div className="kpi__label">Prêmio emitido · mês</div>
              <div className="kpi__value num-tab"><span className="cur">R$</span>286.412</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <span className="kpi__delta">↗ 18,4%</span>
                <span className="kpi__foot">vs. maio</span>
              </div>
            </div>
            <div className="kpi">
              <div className="kpi__label">Comissão a receber</div>
              <div className="kpi__value num-tab" style={{ color: 'var(--stg-blue-600)' }}>
                <span className="cur" style={{ color: 'var(--stg-blue-500)' }}>R$</span>71.603
              </div>
              <div style={{ marginTop: '6px' }}>
                <span className="kpi__foot">próxima liquidação · <strong style={{ color: 'var(--text-secondary)' }}>15/07</strong></span>
              </div>
            </div>
            <div className="kpi">
              <div className="kpi__label">Boletos vencidos</div>
              <div className="kpi__value num-tab" style={{ color: 'var(--coral-600)' }}>12</div>
              <div style={{ marginTop: '6px' }}>
                <span className="kpi__foot">R$ 42.180 em atraso</span>
              </div>
            </div>
            <div className="kpi">
              <div className="kpi__label">Sinistros abertos</div>
              <div className="kpi__value num-tab">3</div>
              <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                <span className="badge badge--amber">2 em análise</span>
                <span className="badge badge--coral">1 pendente</span>
              </div>
            </div>
            <div className="kpi">
              <div className="kpi__label">Renovações · 30 dias</div>
              <div className="kpi__value num-tab">7</div>
              <div style={{ marginTop: '6px' }}>
                <span className="kpi__foot">R$ 184.220 em prêmio</span>
              </div>
            </div>
          </div>

          {/* Chart + Activity */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '20px' }}>
            {/* Chart card */}
            <div className="card" style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <div className="card__label">Produção mensal</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '40px', lineHeight: 1, letterSpacing: '-0.02em', fontFeatureSettings: '"tnum"' }}>
                    <span style={{ fontSize: '18px', color: 'var(--text-muted)', verticalAlign: '6px', marginRight: '4px', fontFamily: 'var(--font-sans)' }}>R$</span>
                    1.284.630
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    12 meses · <span style={{ color: 'var(--emerald-600)', fontWeight: 600 }}>+42% YoY</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '3px', background: 'var(--gray-100)', padding: '3px', borderRadius: '8px' }}>
                  {['12M', '6M', '3M', 'M'].map((t, i) => (
                    <button key={i} style={{
                      padding: '5px 10px', fontSize: '12px', border: 0, borderRadius: '6px',
                      background: i === 0 ? '#fff' : 'transparent',
                      color: i === 0 ? 'var(--text-primary)' : 'var(--text-muted)',
                      fontWeight: i === 0 ? 600 : 400, cursor: 'pointer',
                      boxShadow: i === 0 ? 'var(--shadow-sm)' : 'none',
                      fontFamily: 'inherit',
                    }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bar chart */}
              <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '10px', paddingBottom: '24px', position: 'relative' }}>
                {/* Grid lines */}
                <div style={{ position: 'absolute', inset: '0 0 24px 0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
                  {[0, 1, 2, 3].map(i => <div key={i} style={{ borderTop: '1px dashed var(--border)' }} />)}
                </div>
                {production.map((v, i) => {
                  const h = (v / maxP) * 100
                  const isLast = i === production.length - 1
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', position: 'relative', zIndex: 1 }}>
                      <div style={{
                        width: '100%', height: `${h}%`,
                        background: isLast ? 'var(--stg-blue-500)' : 'var(--stg-navy-800)',
                        borderRadius: '5px 5px 0 0',
                        position: 'relative',
                        minHeight: '4px',
                        transition: 'height 0.3s',
                      }}>
                        {isLast && (
                          <div style={{
                            position: 'absolute', top: '-28px', left: '50%', transform: 'translateX(-50%)',
                            background: 'var(--stg-navy-900)', color: '#fff', fontSize: '10px',
                            padding: '3px 7px', borderRadius: '5px', whiteSpace: 'nowrap', fontWeight: 600,
                          }}>
                            R$ 286.412
                          </div>
                        )}
                      </div>
                      <div style={{
                        position: 'absolute', bottom: '-20px', fontSize: '10px',
                        fontWeight: isLast ? 700 : 400,
                        color: isLast ? 'var(--text-primary)' : 'var(--text-muted)',
                        letterSpacing: '0.01em',
                      }}>
                        {months[i]}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Legend */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                {[
                  { l: 'RC Ambiental', v: 'R$ 142.680', p: '49,8%', c: 'var(--stg-navy-800)' },
                  { l: 'Transportes',  v: 'R$ 108.220', p: '37,8%', c: 'var(--stg-blue-500)' },
                  { l: 'Vida & AP',    v: 'R$ 35.512',  p: '12,4%', c: 'var(--emerald-600)' },
                ].map((s, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '3px' }}>
                      <span style={{ width: '9px', height: '9px', borderRadius: '3px', background: s.c, flexShrink: 0 }} />
                      <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>{s.l}</span>
                    </div>
                    <div style={{ fontSize: '17px', fontWeight: 600, letterSpacing: '-0.01em', fontFeatureSettings: '"tnum"' }}>{s.v}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.p} do mês</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity feed */}
            <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <div className="card__label" style={{ margin: 0 }}>Últimas atividades</div>
                <button style={{ background: 'none', border: 0, fontSize: '12px', color: 'var(--stg-navy-700)', fontWeight: 600, cursor: 'pointer' }}>
                  Ver tudo →
                </button>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', letterSpacing: '-0.01em', marginBottom: '12px' }}>Hoje</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0', overflow: 'hidden' }}>
                {activities.map((a, i) => {
                  const cm = colorMap[a.cor]
                  return (
                    <div key={i} style={{
                      display: 'grid', gridTemplateColumns: '36px 1fr auto', gap: '12px',
                      alignItems: 'start', padding: '10px 0',
                      borderBottom: i < activities.length - 1 ? '1px solid var(--border)' : 'none',
                    }}>
                      <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: cm.bg, color: cm.fg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                        <Icon name={a.icon} size={15} />
                      </div>
                      <div>
                        <div style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.4 }}>{a.txt}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>{a.sub}</div>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>{a.t}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Bottom row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '20px' }}>
            {/* Renewals priority */}
            <div className="card" style={{
              padding: '22px 26px',
              background: 'linear-gradient(135deg, #F7F5F0 0%, #EDE7D8 100%)',
              border: '1px solid var(--amber-100)',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                <div>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    padding: '4px 10px', background: 'var(--stg-blue-500)', color: '#fff',
                    borderRadius: '100px', fontSize: '10px', fontWeight: 700,
                    letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '8px',
                  }}>
                    Prioridade
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
                    7 apólices vencem nos próximos 30 dias
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    R$ 184.220 em prêmio · retenção histórica de 82%
                  </div>
                </div>
                <button className="btn btn--primary btn--sm" style={{ flexShrink: 0 }} onClick={() => navigate('/renovacoes')}>
                  Ver renovações →
                </button>
              </div>

              <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                {renewals.map((r, i) => (
                  <div key={i} style={{
                    background: 'rgba(255,255,255,0.75)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px', padding: '12px 14px',
                  }}>
                    <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.c}</div>
                    <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '2px' }}>Vence {r.d}</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '4px', fontFamily: 'var(--font-mono)', fontFeatureSettings: '"tnum"' }}>
                      {fmtBRL(r.p)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div className="card" style={{ padding: '22px 26px' }}>
              <div className="card__label">Ações rápidas</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  { icon: 'quote' as const, t: 'Nova cotação', d: 'RC, Transportes, Vida', path: '/cotacoes/nova' },
                  { icon: 'endorsement' as const, t: 'Solicitar endosso', d: 'Alteração em apólice', path: '/endossos' },
                  { icon: 'claim' as const, t: 'Abrir sinistro', d: 'Comunicar ocorrência', path: '/sinistros' },
                  { icon: 'download' as const, t: 'Baixar relatório', d: 'Produção · comissões', path: '/financeiro/relatorios' },
                ].map((a, i) => (
                  <button key={i} onClick={() => navigate(a.path)} style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '14px', background: '#fff', border: '1px solid var(--border)',
                    borderRadius: '10px', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                    transition: 'all 0.15s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--gray-50)')}
                    onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
                  >
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '8px',
                      background: 'var(--stg-navy-50)', color: 'var(--stg-navy-800)',
                      display: 'grid', placeItems: 'center', flexShrink: 0,
                    }}>
                      <Icon name={a.icon} size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{a.t}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>{a.d}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          </>}
        </div>
      </div>
    </div>
  )
}
