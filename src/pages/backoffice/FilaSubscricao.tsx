import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useCotacoes } from '../../hooks/queries'
import { fmtBRL, fmtDate } from '../../utils/format'
import type { StatusCotacao } from '../../types/Cotacao'

// ─── Configuração visual por status ──────────────────────────────────────────

const STATUS_CFG: Record<StatusCotacao, { label: string; cls: string }> = {
  rascunho:      { label: 'Rascunho',      cls: 'badge--gray'  },
  em_subscricao: { label: 'Em Subscrição', cls: 'badge--amber' },
  aprovada:      { label: 'Aprovada',      cls: 'badge--sage'  },
  recusada:      { label: 'Recusada',      cls: 'badge--terra' },
  emitida:       { label: 'Emitida',       cls: 'badge--navy'  },
}

// ─── Prioridade de risco ──────────────────────────────────────────────────────

function riskLevel(lmi: number, sinistros?: number): { label: string; color: string } {
  if (lmi >= 5_000_000 || (sinistros ?? 0) >= 2) return { label: 'Alto',  color: 'var(--coral-600)' }
  if (lmi >= 2_000_000)                           return { label: 'Médio', color: 'var(--amber-600)' }
  return                                                  { label: 'Baixo', color: 'var(--emerald-600)' }
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function FilaSubscricao() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [actionId, setActionId] = useState<string | null>(null)

  const { data: cotacoes = [], isLoading } = useCotacoes({ status: 'em_subscricao' })

  const filtered = cotacoes.filter(c => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      c.numero.toLowerCase().includes(q) ||
      c.seguradoNome.toLowerCase().includes(q) ||
      c.produtoNome.toLowerCase().includes(q)
    )
  })

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={[{ label: 'Backoffice' }, { label: 'Fila de Subscrição' }]}
          actions={
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ position: 'relative' }}>
                <Icon name="search" size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="field__input"
                  placeholder="Buscar cotação…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ paddingLeft: 32, width: 220, height: 36, fontSize: 13 }}
                />
              </div>
            </div>
          }
        />

        <div className="page">
          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {[
              { label: 'Em Subscrição', value: cotacoes.length, color: 'var(--amber-600)', icon: '⏳' },
              { label: 'Prêmio Estimado Total', value: fmtBRL(cotacoes.reduce((s, c) => s + (c.premioEstimado ?? 0), 0)), color: 'var(--stg-navy-800)', icon: '💰' },
              { label: 'Risco Alto', value: cotacoes.filter(c => riskLevel(c.dadosWizard.lmiSolicitado ?? 0, c.dadosWizard.sinistrosUltimos5Anos).label === 'Alto').length, color: 'var(--coral-600)', icon: '⚠️' },
              { label: 'Aguardando há +3 dias', value: cotacoes.filter(c => { const d = (Date.now() - new Date(c.criadoEm).getTime()) / 86400000; return d > 3 }).length, color: 'var(--coral-500)', icon: '🕐' },
            ].map((k, i) => (
              <div key={i} className="kpi">
                <div className="kpi__label">{k.icon} {k.label}</div>
                <div className="kpi__value" style={{ fontSize: 28, color: k.color }}>{k.value}</div>
              </div>
            ))}
          </div>

          {/* Tabela */}
          <div className="card" style={{ overflow: 'hidden', flex: 1 }}>
            {isLoading ? (
              <div style={{ padding: 32 }}>
                {[1,2,3,4].map(i => <div key={i} className="skeleton skeleton--row" style={{ height: 52, marginBottom: 8 }} />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">✅</div>
                <div className="empty-state__title">Fila limpa!</div>
                <div className="empty-state__desc">Não há cotações aguardando subscrição.</div>
              </div>
            ) : (
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Cotação</th>
                    <th>Segurado</th>
                    <th>Produto</th>
                    <th style={{ width: 120 }}>Prêmio Est.</th>
                    <th style={{ width: 100 }}>LMI</th>
                    <th style={{ width: 90 }}>Risco</th>
                    <th style={{ width: 110 }}>Criado em</th>
                    <th style={{ width: 80 }}>Corretor</th>
                    <th style={{ width: 160 }}>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(c => {
                    const risk = riskLevel(c.dadosWizard.lmiSolicitado ?? 0, c.dadosWizard.sinistrosUltimos5Anos)
                    const dias = Math.floor((Date.now() - new Date(c.criadoEm).getTime()) / 86400000)
                    return (
                      <tr key={c.id} style={{ cursor: 'pointer' }}>
                        <td>
                          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13, color: 'var(--stg-navy-800)' }}>{c.numero}</div>
                          {dias > 3 && <div style={{ fontSize: 11, color: 'var(--coral-600)', marginTop: 2 }}>⏰ {dias}d aguardando</div>}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{c.seguradoNome}</div>
                        </td>
                        <td>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{c.produtoNome}</div>
                        </td>
                        <td className="num" style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600 }}>
                          {c.premioEstimado ? fmtBRL(c.premioEstimado) : '—'}
                        </td>
                        <td className="num" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>
                          {c.dadosWizard.lmiSolicitado ? fmtBRL(c.dadosWizard.lmiSolicitado) : '—'}
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: 12, color: risk.color }}>● {risk.label}</span>
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{fmtDate(c.criadoEm)}</td>
                        <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {c.corretorId === 'usr-001' ? 'Gean M.' :
                           c.corretorId === 'usr-002' ? 'Priscila A.' : 'Ricardo F.'}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              className="btn btn--accent btn--sm"
                              onClick={() => setActionId(c.id)}
                              style={{ fontSize: 11, padding: '5px 10px' }}
                            >
                              <Icon name="check" size={12} /> Aprovar
                            </button>
                            <button
                              className="btn btn--destructive btn--sm"
                              style={{ fontSize: 11, padding: '5px 10px' }}
                            >
                              <Icon name="x" size={12} /> Recusar
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Modal de aprovação */}
        {actionId && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(10,25,56,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          }} onClick={() => setActionId(null)}>
            <div
              style={{ background: '#fff', borderRadius: 16, padding: 32, width: 460, boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Aprovar Cotação</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                Confirme o prêmio final e aprove a cotação para emissão da apólice.
              </div>
              {(() => {
                const c = cotacoes.find(x => x.id === actionId)!
                return (
                  <div style={{ background: 'var(--bg-page)', borderRadius: 10, padding: 16, marginBottom: 24 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      {[
                        { label: 'Cotação', value: c.numero },
                        { label: 'Segurado', value: c.seguradoNome },
                        { label: 'Produto', value: c.produtoNome },
                        { label: 'Prêmio Est.', value: c.premioEstimado ? fmtBRL(c.premioEstimado) : '—' },
                      ].map((f, i) => (
                        <div key={i}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 3 }}>{f.label}</div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{f.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })()}
              <div className="field" style={{ marginBottom: 16 }}>
                <label className="field__label">Prêmio Final Aprovado (R$)</label>
                <input className="field__input" type="number" defaultValue={cotacoes.find(x => x.id === actionId)?.premioEstimado} />
              </div>
              <div className="field" style={{ marginBottom: 24 }}>
                <label className="field__label">Observações para o corretor</label>
                <textarea className="field__input" rows={3} placeholder="Ex.: Aprovado com franquia ajustada para R$ 30.000…" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn btn--ghost" onClick={() => setActionId(null)}>Cancelar</button>
                <button className="btn btn--accent" onClick={() => setActionId(null)}>
                  <Icon name="check" size={14} /> Confirmar Aprovação
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
