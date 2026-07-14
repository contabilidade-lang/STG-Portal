import React, { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Segurado } from '../../../types/Segurado'
import { useParcelasBySegurado } from '../../../hooks/queries'
import { fmtBRL, fmtDate } from '../../../utils/format'
import type { StatusParcela } from '../../../types/Parcela'

interface Ctx { segurado: Segurado }

const STATUS_PAR: Record<StatusParcela, { label: string; cls: string }> = {
  aberta:   { label: 'Em Aberto',  cls: 'badge--blue'  },
  paga:     { label: 'Paga',       cls: 'badge--sage'  },
  vencida:  { label: 'Vencida',    cls: 'badge--terra' },
  cancelada:{ label: 'Cancelada',  cls: 'badge--gray'  },
}

type FiltroStatus = 'todos' | 'aberta' | 'vencida' | 'paga'

export default function TabFinanceiro() {
  const { segurado } = useOutletContext<Ctx>()
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('todos')
  const { data: parcelas = [], isLoading } = useParcelasBySegurado(segurado.id)

  const abertas  = parcelas.filter(p => p.status === 'aberta')
  const vencidas = parcelas.filter(p => p.status === 'vencida')
  const pagas    = parcelas.filter(p => p.status === 'paga')

  const totalEmAberto = [...abertas, ...vencidas].reduce((s, p) => s + p.valor, 0)
  const totalPago     = pagas.reduce((s, p) => s + (p.valorPago ?? p.valor), 0)
  const totalCarteira = parcelas.reduce((s, p) => s + p.valor, 0)

  const parcelasFiltradas = filtroStatus === 'todos'
    ? parcelas
    : parcelas.filter(p => p.status === filtroStatus)

  if (isLoading) return (
    <div className="tab-content">
      {[1,2,3,4].map(i => <div key={i} className="skeleton skeleton--row" style={{ height: 48, marginBottom: 8 }} />)}
    </div>
  )

  if (parcelas.length === 0) return (
    <div className="tab-content">
      <div className="empty-state">
        <div className="empty-state__icon">💳</div>
        <div className="empty-state__title">Nenhuma parcela encontrada</div>
        <div className="empty-state__desc">Este segurado não possui parcelas registradas.</div>
      </div>
    </div>
  )

  return (
    <div className="tab-content">
      {/* KPIs financeiros */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'Total Carteira',  value: fmtBRL(totalCarteira),  color: 'var(--stg-navy-700)' },
          { label: 'Em Aberto',       value: fmtBRL(totalEmAberto),  color: vencidas.length > 0 ? 'var(--coral-600)' : 'var(--stg-navy-700)' },
          { label: 'Total Pago',      value: fmtBRL(totalPago),       color: 'var(--stg-sage-700)' },
          { label: 'Vencidas',        value: `${vencidas.length} parcela${vencidas.length !== 1 ? 's' : ''}`, color: vencidas.length > 0 ? 'var(--coral-600)' : 'var(--stg-sage-700)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '14px 18px',
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Alerta de vencidas */}
      {vencidas.length > 0 && (
        <div style={{
          padding: '10px 16px',
          background: 'var(--coral-50, #fff1f2)',
          border: '1px solid var(--coral-200, #fecdd3)',
          borderRadius: 8,
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 12.5,
          color: 'var(--coral-700, #be123c)',
          fontWeight: 600,
        }}>
          ⚠️ {vencidas.length} parcela{vencidas.length !== 1 ? 's' : ''} vencida{vencidas.length !== 1 ? 's' : ''} —
          total {fmtBRL(vencidas.reduce((s, p) => s + p.valor, 0))} em inadimplência
        </div>
      )}

      {/* Filtro de status */}
      <div style={{ display: 'flex', gap: 1, borderRadius: 7, overflow: 'hidden', border: '1px solid var(--border)', alignSelf: 'flex-start', width: 'fit-content', marginBottom: 14 }}>
        {([
          { key: 'todos',  label: `Todos (${parcelas.length})` },
          { key: 'aberta', label: `Em Aberto (${abertas.length})` },
          { key: 'vencida',label: `Vencidas (${vencidas.length})` },
          { key: 'paga',   label: `Pagas (${pagas.length})` },
        ] as { key: FiltroStatus; label: string }[]).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFiltroStatus(key)}
            style={{
              padding: '6px 14px',
              fontSize: 12,
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              background: filtroStatus === key ? 'var(--stg-navy-700)' : 'var(--bg)',
              color: filtroStatus === key ? '#fff' : 'var(--text-secondary)',
              transition: 'all 0.15s',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tabela de parcelas */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
        {parcelasFiltradas.length === 0 ? (
          <div className="empty-state" style={{ padding: 40 }}>
            <div className="empty-state__icon">✅</div>
            <div className="empty-state__title">Nenhuma parcela neste filtro</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)', background: 'var(--bg)' }}>
                {['Parcela', 'Apólice', 'Vencimento', 'Valor', 'Pgto.', 'Status'].map(h => (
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
              {parcelasFiltradas.map(par => {
                const st = STATUS_PAR[par.status]
                const isVencida = par.status === 'vencida'
                return (
                  <tr key={par.id} style={{
                    borderBottom: '1px solid var(--border)',
                    background: isVencida ? 'var(--coral-50, #fff1f2)' : undefined,
                  }}>
                    <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      {String(par.numero).padStart(2, '0')}/{String(par.totalParcelas).padStart(2, '0')}
                    </td>
                    <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-tertiary)' }}>
                      {par.apoliceId.replace('ap-', 'AP-').toUpperCase()}
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 12.5, color: isVencida ? 'var(--coral-700, #be123c)' : 'var(--text-secondary)', fontWeight: isVencida ? 700 : undefined }}>
                      {fmtDate(par.vencimento)}
                    </td>
                    <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--stg-navy-800)' }}>
                      {fmtBRL(par.valor)}
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>
                      {par.dataPagamento ? fmtDate(par.dataPagamento) : '—'}
                    </td>
                    <td style={{ padding: '10px 14px' }}>
                      <span className={`badge ${st.cls}`}>{st.label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
