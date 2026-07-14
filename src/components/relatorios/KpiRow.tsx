import React from 'react'
import type { KpiRelatorio } from '../../types/Relatorio'

function fmtValor(v: string | number, format?: KpiRelatorio['format']): string {
  if (typeof v === 'string') return v
  switch (format) {
    case 'brl': return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
    case 'pct': return `${v.toFixed(1)}%`
    case 'number': return v.toLocaleString('pt-BR')
    default: return String(v)
  }
}

interface Props {
  kpis: KpiRelatorio[]
}

export function KpiRow({ kpis }: Props) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${Math.min(kpis.length, 4)}, 1fr)`,
      gap: 16,
      marginBottom: 24,
    }}>
      {kpis.map((kpi, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
            borderRadius: 12,
            padding: '20px 24px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {kpi.label}
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>
            {fmtValor(kpi.valor, kpi.format)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
            {kpi.delta !== undefined && (
              <span style={{
                fontSize: 12,
                fontWeight: 600,
                color: kpi.delta >= 0 ? 'var(--stg-sage)' : 'var(--stg-terra)',
                background: kpi.delta >= 0 ? 'var(--stg-sage-light, #d1fae5)' : 'var(--stg-terra-light, #fee2e2)',
                padding: '2px 6px',
                borderRadius: 4,
              }}>
                {kpi.delta >= 0 ? '▲' : '▼'} {Math.abs(kpi.delta)}%
              </span>
            )}
            {kpi.hint && (
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {kpi.deltaLabel ?? ''} {kpi.hint}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
