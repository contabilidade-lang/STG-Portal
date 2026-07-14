import React from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import type { Segurado } from '../../../types/Segurado'
import { useSinistrosBySegurado } from '../../../hooks/queries'
import { fmtBRL, fmtDate } from '../../../utils/format'
import type { StatusSinistro } from '../../../types/Sinistro'

interface Ctx { segurado: Segurado }

const STATUS_SIN: Record<StatusSinistro, { label: string; cls: string }> = {
  aviso:     { label: 'Em Aviso',     cls: 'badge--blue'  },
  regulacao: { label: 'Em Regulação', cls: 'badge--amber' },
  aprovado:  { label: 'Aprovado',     cls: 'badge--sage'  },
  pago:      { label: 'Pago',         cls: 'badge--navy'  },
  negado:    { label: 'Negado',       cls: 'badge--terra' },
  reaberto:  { label: 'Reaberto',     cls: 'badge--amber' },
}

export default function TabSinistros() {
  const { segurado } = useOutletContext<Ctx>()
  const navigate = useNavigate()
  const { data: sinistros = [], isLoading } = useSinistrosBySegurado(segurado.id)

  if (isLoading) return (
    <div className="tab-content">
      {[1,2,3].map(i => <div key={i} className="skeleton skeleton--row" style={{ height: 56, marginBottom: 8 }} />)}
    </div>
  )

  if (sinistros.length === 0) return (
    <div className="tab-content">
      <div className="empty-state">
        <div className="empty-state__icon">🛡️</div>
        <div className="empty-state__title">Nenhum sinistro registrado</div>
        <div className="empty-state__desc">Este segurado não possui sinistros em nenhuma de suas apólices.</div>
      </div>
    </div>
  )

  const abertos   = sinistros.filter(s => s.status === 'aviso' || s.status === 'regulacao').length
  const totalPago = sinistros.filter(s => s.status === 'pago').reduce((a, s) => a + s.valorPago, 0)
  const totalRes  = sinistros.reduce((a, s) => a + s.valorReserva, 0)

  return (
    <div className="tab-content">
      {/* KPIs */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'Total Sinistros', value: sinistros.length.toString() },
          { label: 'Em Aberto',       value: abertos.toString(), color: abertos > 0 ? 'var(--coral-600)' : undefined },
          { label: 'Total Pago',      value: fmtBRL(totalPago) },
          { label: 'Reserva Técnica', value: fmtBRL(totalRes) },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '12px 18px',
            minWidth: 130,
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: color ?? 'var(--stg-navy-700)' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Tabela */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border)', background: 'var(--bg)' }}>
              {['Sinistro', 'Apólice', 'Ocorrência', 'Tipo', 'Reserva', 'Pago', 'Status', ''].map(h => (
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
            {sinistros.map(sin => {
              const st = STATUS_SIN[sin.status]
              return (
                <tr
                  key={sin.id}
                  onClick={() => navigate(`/sinistros/${sin.id}`, {
                    state: {
                      fromSegurado: segurado.id,
                      fromSeguradoNome: segurado.nomeFantasia ?? segurado.nome,
                    },
                  })}
                  style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                  onMouseLeave={e => (e.currentTarget.style.background = '')}
                >
                  <td style={{ padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 700, color: 'var(--stg-navy-700)' }}>
                    {sin.numero}
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>
                    <div style={{ fontFamily: 'var(--font-mono)' }}>{sin.apoliceNumero}</div>
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>
                    <div>{fmtDate(sin.dataOcorrencia)}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>aviso {fmtDate(sin.dataAviso)}</div>
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-secondary)', maxWidth: 140 }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sin.tipoOcorrencia}
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    {fmtBRL(sin.valorReserva)}
                  </td>
                  <td style={{ padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: 12.5, color: sin.valorPago > 0 ? 'var(--stg-sage-700)' : 'var(--text-tertiary)' }}>
                    {sin.valorPago > 0 ? fmtBRL(sin.valorPago) : '—'}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span className={`badge ${st.cls}`}>{st.label}</span>
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                    <button className="btn btn--ghost btn--sm" onClick={e => { e.stopPropagation(); navigate(`/sinistros/${sin.id}`) }} style={{ fontSize: 11 }}>
                      Ver →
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
