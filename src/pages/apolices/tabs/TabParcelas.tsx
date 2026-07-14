import React from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Apolice } from '../../../types/Apolice'
import { useParcelasByApolice } from '../../../hooks/queries'
import { fmtBRL, fmtDate } from '../../../utils/format'
import type { StatusParcela } from '../../../types/Parcela'

interface Ctx { apolice: Apolice }

const STATUS_PARCELA: Record<StatusParcela, { label: string; cls: string }> = {
  paga:      { label: 'Paga',      cls: 'badge--sage'  },
  aberta:    { label: 'Aberta',    cls: 'badge--blue'  },
  vencida:   { label: 'Vencida',   cls: 'badge--terra' },
  cancelada: { label: 'Cancelada', cls: 'badge--gray'  },
}

export default function TabParcelas() {
  const { apolice } = useOutletContext<Ctx>()
  const { data: parcelas = [], isLoading } = useParcelasByApolice(apolice.id)

  if (isLoading) return (
    <div className="tab-content">
      {[1,2,3,4,5].map(i => <div key={i} className="skeleton skeleton--kpi" />)}
    </div>
  )

  const pagas   = parcelas.filter(p => p.status === 'paga').length
  const abertas = parcelas.filter(p => p.status === 'aberta').length
  const vencidas = parcelas.filter(p => p.status === 'vencida').length
  const totalPago = parcelas.reduce((s, p) => s + (p.valorPago ?? 0), 0)

  return (
    <div className="tab-content">
      {/* KPI resumo */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { label: 'Pagas',    value: pagas,    sub: fmtBRL(totalPago),          color: 'var(--emerald-600)' },
          { label: 'Abertas',  value: abertas,  sub: 'aguardando pagamento',     color: 'var(--stg-blue-600)' },
          { label: 'Vencidas', value: vencidas, sub: 'atenção necessária',       color: vencidas > 0 ? 'var(--coral-600)' : undefined },
          { label: 'Total',    value: parcelas.length, sub: `${apolice.numeroParcelas} parcelas`, color: undefined },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="kpi">
            <div className="kpi__label">{label}</div>
            <div className="kpi__value num-tab" style={{ fontSize: 24, color }}>{value}</div>
            <div className="kpi__foot">{sub}</div>
          </div>
        ))}
      </div>

      {/* Tabela */}
      <table className="tbl">
        <thead>
          <tr>
            <th style={{ width: 60 }}>#</th>
            <th>Vencimento</th>
            <th style={{ textAlign: 'right' }}>Valor</th>
            <th>Pagamento</th>
            <th style={{ textAlign: 'center' }}>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {parcelas.map(p => {
            const st = STATUS_PARCELA[p.status]
            return (
              <tr key={p.id}>
                <td style={{ color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                  {p.numero}/{p.totalParcelas}
                </td>
                <td style={{ fontWeight: 600 }}>{fmtDate(p.vencimento)}</td>
                <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                  {fmtBRL(p.valor)}
                </td>
                <td style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>
                  {p.dataPagamento ? fmtDate(p.dataPagamento) : '—'}
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className={`badge ${st.cls}`}>
                    <span className="badge__dot" /> {st.label}
                  </span>
                </td>
                <td>
                  {(p.status === 'aberta' || p.status === 'vencida') && p.linhaDigitavel && (
                    <button className="btn btn--ghost btn--sm"
                      onClick={() => navigator.clipboard?.writeText(p.linhaDigitavel ?? '')}
                      title={p.linhaDigitavel}
                    >
                      2ª via
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
