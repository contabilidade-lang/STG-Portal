import React from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import type { Segurado } from '../../../types/Segurado'
import { useApolicesBySegurado } from '../../../hooks/queries'
import { fmtBRL, fmtDate, vigenciaPct, diasRestantes } from '../../../utils/format'
import type { StatusApolice } from '../../../types/Apolice'

interface Ctx { segurado: Segurado }

const STATUS_AP: Record<StatusApolice, { label: string; cls: string }> = {
  ativa:      { label: 'Ativa',      cls: 'badge--sage'  },
  vencida:    { label: 'Vencida',    cls: 'badge--gray'  },
  cancelada:  { label: 'Cancelada',  cls: 'badge--terra' },
  suspensa:   { label: 'Suspensa',   cls: 'badge--amber' },
  renovada:   { label: 'Renovada',   cls: 'badge--navy'  },
}

export default function TabApolices() {
  const { segurado } = useOutletContext<Ctx>()
  const navigate = useNavigate()
  const { data: apolices = [], isLoading } = useApolicesBySegurado(segurado.id)

  if (isLoading) return (
    <div className="tab-content">
      {[1,2,3].map(i => <div key={i} className="skeleton skeleton--row" style={{ height: 56, marginBottom: 8 }} />)}
    </div>
  )

  if (apolices.length === 0) return (
    <div className="tab-content">
      <div className="empty-state">
        <div className="empty-state__icon">📋</div>
        <div className="empty-state__title">Nenhuma apólice encontrada</div>
        <div className="empty-state__desc">Este segurado não possui apólices vinculadas.</div>
      </div>
    </div>
  )

  const vigentes    = apolices.filter(a => a.status === 'ativa').length
  const totalPremio = apolices.filter(a => a.status === 'ativa').reduce((s, a) => s + a.premioTotal, 0)

  return (
    <div className="tab-content">
      {/* Resumo */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'Total de Apólices', value: apolices.length.toString() },
          { label: 'Ativas',            value: vigentes.toString(), color: 'var(--stg-sage-700)' },
          { label: 'Prêmio Ativo',      value: fmtBRL(totalPremio) },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '12px 18px',
            minWidth: 140,
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: color ?? 'var(--stg-navy-700)' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Tabela */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border)', background: 'var(--bg)' }}>
              {['Apólice', 'Produto', 'Vigência', 'Prêmio', 'Status', 'Progresso', ''].map(h => (
                <th key={h} style={{
                  padding: '10px 14px',
                  textAlign: 'left',
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--text-tertiary)',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {apolices.map(ap => {
              const st  = STATUS_AP[ap.status]
              const pct = vigenciaPct(ap.vigenciaInicio, ap.vigenciaFim)
              const dias = diasRestantes(ap.vigenciaFim)
              const barColor = pct > 90 ? 'var(--coral-500)' : pct > 70 ? 'var(--stg-amber-500)' : 'var(--stg-sage-500)'

              return (
                <tr
                  key={ap.id}
                  onClick={() => navigate(`/apolices/${ap.id}/visao-geral`)}
                  style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                  onMouseLeave={e => (e.currentTarget.style.background = '')}
                >
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 700, color: 'var(--stg-navy-700)' }}>
                      {ap.numero}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                      {new Date(ap.vigenciaInicio).getFullYear()}
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    {ap.produtoNome}
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>
                    <div>{fmtDate(ap.vigenciaInicio)}</div>
                    <div style={{ color: 'var(--text-tertiary)' }}>até {fmtDate(ap.vigenciaFim)}</div>
                  </td>
                  <td style={{ padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--stg-navy-800)' }}>
                    {fmtBRL(ap.premioTotal)}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span className={`badge ${st.cls}`}>{st.label}</span>
                  </td>
                  <td style={{ padding: '12px 14px', minWidth: 120 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 4 }}>
                      {ap.status === 'vigente' ? `${dias > 0 ? `${dias}d restantes` : 'vence hoje'}` : '—'}
                    </div>
                    {ap.status === 'vigente' && (
                      <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: 2 }} />
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                    <button
                      className="btn btn--ghost btn--sm"
                      onClick={e => { e.stopPropagation(); navigate(`/apolices/${ap.id}/visao-geral`) }}
                      style={{ fontSize: 11 }}
                    >
                      Abrir →
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
