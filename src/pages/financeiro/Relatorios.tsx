import React, { useState } from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { FinanceiroNav } from './Comissoes'

const cats = ['Todos', 'Produção', 'Financeiro', 'Operação', 'Regulatório']

const reports = [
  { icon: 'trend' as const, c: 'navy', t: 'Produção por produto', desc: 'Prêmios emitidos por produto e período', cat: 'Produção' },
  { icon: 'commission' as const, c: 'blue', t: 'Comissões apuradas', desc: 'Extrato detalhado de comissões', cat: 'Financeiro' },
  { icon: 'invoice' as const, c: 'amber', t: 'Inadimplência de boletos', desc: 'Boletos vencidos e em atraso', cat: 'Financeiro' },
  { icon: 'policy' as const, c: 'sage', t: 'Apólices vigentes', desc: 'Carteira ativa com detalhes de cobertura', cat: 'Operação' },
  { icon: 'renewal' as const, c: 'blue', t: 'Pipeline de renovações', desc: 'Apólices a vencer nos próximos 90d', cat: 'Operação' },
  { icon: 'claim' as const, c: 'coral', t: 'Sinistros em aberto', desc: 'Relatório de regulação e reservas técnicas', cat: 'Operação' },
  { icon: 'building' as const, c: 'violet', t: 'Relatório SUSEP', desc: 'Movimentação mensal obrigatória', cat: 'Regulatório' },
  { icon: 'money' as const, c: 'sage', t: 'IOF retido', desc: 'Cálculo e retenção de IOF por período', cat: 'Regulatório' },
  { icon: 'map' as const, c: 'navy', t: 'Relatório geográfico', desc: 'Distribuição de riscos por região', cat: 'Produção' },
]

const colorsMap: Record<string, { bg: string; fg: string }> = {
  navy:   { bg: 'var(--stg-navy-50)', fg: 'var(--stg-navy-800)' },
  blue:   { bg: 'var(--stg-blue-50)', fg: 'var(--stg-blue-600)' },
  sage:   { bg: 'var(--emerald-50)', fg: 'var(--emerald-700)' },
  amber:  { bg: 'var(--amber-50)', fg: 'var(--amber-700)' },
  coral:  { bg: 'var(--coral-50)', fg: 'var(--coral-700)' },
  violet: { bg: 'var(--violet-50)', fg: 'var(--violet-600)' },
}

export default function Relatorios() {
  const [activeCat, setActiveCat] = useState('Todos')

  const filtered = reports.filter(r => activeCat === 'Todos' || r.cat === activeCat)

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={['Financeiro', 'Relatórios']} />
        <FinanceiroNav active="relatorios" />

        <div className="page">
          <div>
            <div className="eyebrow">Módulo · Financeiro</div>
            <h1 className="h-page" style={{ marginTop: '8px' }}>Relatórios</h1>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '5px 0 0' }}>
              9 relatórios disponíveis · 3 envios agendados
            </p>
          </div>

          {/* Category chips */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {cats.map(c => (
              <button key={c} onClick={() => setActiveCat(c)} style={{
                padding: '7px 16px', borderRadius: '100px', fontSize: '13px', fontWeight: 500,
                border: '1px solid', fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.15s',
                background: activeCat === c ? 'var(--stg-navy-800)' : '#fff',
                color: activeCat === c ? '#fff' : 'var(--text-secondary)',
                borderColor: activeCat === c ? 'var(--stg-navy-800)' : 'var(--border)',
              }}>
                {c}
              </button>
            ))}
          </div>

          {/* Reports grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {filtered.map((r, i) => {
              const cm = colorsMap[r.c] || colorsMap.navy
              return (
                <div key={i} className="card" style={{ padding: '20px 22px', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-sm)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: cm.bg, color: cm.fg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      <Icon name={r.icon} size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '3px' }}>{r.t}</div>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{r.desc}</div>
                      <span style={{ display: 'inline-block', marginTop: '8px', padding: '2px 8px', borderRadius: '100px', fontSize: '10.5px', fontWeight: 700, background: cm.bg, color: cm.fg }}>
                        {r.cat}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '16px', justifyContent: 'flex-end' }}>
                    <button className="btn btn--ghost btn--sm"><Icon name="eye" size={13} /> Visualizar</button>
                    <button className="btn btn--primary btn--sm"><Icon name="download" size={13} /> Gerar</button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Agendamentos */}
          <div className="card" style={{ padding: '20px 24px' }}>
            <div className="card__label">Envios agendados</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {[
                { r: 'Relatório SUSEP', freq: 'Todo dia 1 do mês', dest: 'susep@stgseguros.com.br', prox: '01/08/2026' },
                { r: 'Produção por produto', freq: 'Toda segunda-feira', dest: 'diretoria@intactseguros.com.br', prox: '14/07/2026' },
                { r: 'Inadimplência de boletos', freq: 'A cada 15 dias', dest: 'financeiro@intactseguros.com.br', prox: '20/07/2026' },
              ].map((ag, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 0',
                  borderBottom: i < 2 ? '1px solid var(--border)' : 'none',
                }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--stg-navy-50)', color: 'var(--stg-navy-800)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon name="clock" size={16} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{ag.r}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{ag.freq} · {ag.dest}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Próximo envio</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{ag.prox}</div>
                  </div>
                  <button className="btn btn--ghost btn--sm"><Icon name="edit" size={13} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
