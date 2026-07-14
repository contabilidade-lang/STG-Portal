import React, { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { PeriodoRelatorio, PeriodoFiltro } from '../../types/Relatorio'

const OPCOES: { label: string; value: PeriodoRelatorio }[] = [
  { label: '7d',  value: '7d'  },
  { label: '30d', value: '30d' },
  { label: '90d', value: '90d' },
  { label: '6m',  value: '6m'  },
  { label: '12m', value: '12m' },
  { label: 'YTD', value: 'ytd' },
  { label: 'Custom', value: 'custom' },
]

interface Props {
  value: PeriodoFiltro
  onChange: (p: PeriodoFiltro) => void
}

export function PeriodoFiltroComp({ value, onChange }: Props) {
  const [showCustom, setShowCustom] = useState(false)
  const [inicio, setInicio] = useState(value.inicio ?? '')
  const [fim, setFim] = useState(value.fim ?? '')

  function handleSelect(tipo: PeriodoRelatorio) {
    if (tipo === 'custom') {
      setShowCustom(true)
      return
    }
    setShowCustom(false)
    onChange({ tipo })
  }

  function handleCustomApply() {
    if (inicio && fim) {
      onChange({ tipo: 'custom', inicio, fim })
      setShowCustom(false)
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      {/* Segmented control */}
      <div style={{
        display: 'flex',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-default)',
        borderRadius: 8,
        overflow: 'hidden',
      }}>
        {OPCOES.map(o => (
          <button
            key={o.value}
            onClick={() => handleSelect(o.value)}
            style={{
              padding: '6px 12px',
              fontSize: 13,
              fontWeight: 500,
              border: 'none',
              borderRight: '1px solid var(--border-default)',
              cursor: 'pointer',
              background: value.tipo === o.value ? 'var(--stg-navy)' : 'transparent',
              color: value.tipo === o.value ? '#fff' : 'var(--text-secondary)',
              transition: 'all 0.15s',
            }}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* Modal custom */}
      {showCustom && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: 8,
          padding: '6px 12px',
        }}>
          <input
            type="date"
            value={inicio}
            onChange={e => setInicio(e.target.value)}
            style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border-default)', fontSize: 13 }}
          />
          <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>até</span>
          <input
            type="date"
            value={fim}
            onChange={e => setFim(e.target.value)}
            style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border-default)', fontSize: 13 }}
          />
          <button
            onClick={handleCustomApply}
            disabled={!inicio || !fim}
            style={{
              padding: '4px 12px',
              background: 'var(--stg-navy)',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              fontSize: 13,
              cursor: 'pointer',
              opacity: !inicio || !fim ? 0.5 : 1,
            }}
          >
            Aplicar
          </button>
          <button
            onClick={() => setShowCustom(false)}
            style={{
              padding: '4px 8px',
              background: 'transparent',
              color: 'var(--text-secondary)',
              border: 'none',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Label do período selecionado */}
      {value.tipo === 'custom' && value.inicio && value.fim && (
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          {value.inicio} → {value.fim}
        </span>
      )}
    </div>
  )
}

// ─── Hook para sincronizar com URL query params ────────────────────────────────

export function usePeriodoFiltro(): [PeriodoFiltro, (p: PeriodoFiltro) => void] {
  const [params, setParams] = useSearchParams()
  const tipo = (params.get('periodo') ?? '30d') as PeriodoRelatorio
  const inicio = params.get('inicio') ?? undefined
  const fim    = params.get('fim') ?? undefined
  const value: PeriodoFiltro = { tipo, inicio, fim }

  function onChange(p: PeriodoFiltro) {
    const next = new URLSearchParams(params)
    next.set('periodo', p.tipo)
    if (p.tipo === 'custom' && p.inicio && p.fim) {
      next.set('inicio', p.inicio)
      next.set('fim', p.fim)
    } else {
      next.delete('inicio')
      next.delete('fim')
    }
    setParams(next, { replace: true })
  }

  return [value, onChange]
}
