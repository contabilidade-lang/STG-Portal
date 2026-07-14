import React from 'react'
import type { RegraAplicada } from '../../types/Subscricao'

interface Props {
  regras: RegraAplicada[]
  loading?: boolean
}

const SEV_ICONS: Record<RegraAplicada['severidade'], string> = {
  info:    '✅',
  warning: '⚠️',
  blocker: '🚫',
}

const SEV_COLORS: Record<RegraAplicada['severidade'], string> = {
  info:    '#22c55e',
  warning: '#f59e0b',
  blocker: '#ef4444',
}

export function RegrasCard({ regras, loading }: Props) {
  const blockers = regras.filter(r => r.severidade === 'blocker')
  const warnings = regras.filter(r => r.severidade === 'warning')
  const infos    = regras.filter(r => r.severidade === 'info')

  if (loading) {
    return (
      <div style={cardStyle}>
        <div style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: '1rem' }}>
          Avaliando regras…
        </div>
      </div>
    )
  }

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={titleStyle}>🎯 Regras Aplicadas ({regras.length})</h3>
        <div style={{ display: 'flex', gap: 6, fontSize: 11 }}>
          {blockers.length > 0 && (
            <span style={{ color: '#ef4444', fontWeight: 700 }}>🚫 {blockers.length} blocker{blockers.length > 1 ? 's' : ''}</span>
          )}
          {warnings.length > 0 && (
            <span style={{ color: '#f59e0b', fontWeight: 600 }}>⚠️ {warnings.length}</span>
          )}
          {infos.length > 0 && (
            <span style={{ color: '#22c55e', fontWeight: 600 }}>✅ {infos.length}</span>
          )}
        </div>
      </div>

      {blockers.length > 0 && (
        <div style={{ background: '#fef2f2', borderRadius: 8, padding: '10px 12px', marginBottom: 8, border: '1px solid #fecaca' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#dc2626', marginBottom: 6 }}>
            BLOQUEIO — impede aceite direto
          </div>
          {blockers.map(r => <RegraItem key={r.regraId} regra={r} />)}
        </div>
      )}

      {warnings.length > 0 && (
        <div style={{ background: '#fffbeb', borderRadius: 8, padding: '10px 12px', marginBottom: 8, border: '1px solid #fde68a' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#d97706', marginBottom: 6 }}>
            AVISOS — atenção recomendada
          </div>
          {warnings.map(r => <RegraItem key={r.regraId} regra={r} />)}
        </div>
      )}

      {infos.map(r => <RegraItem key={r.regraId} regra={r} />)}
    </div>
  )
}

function RegraItem({ regra }: { regra: RegraAplicada }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 8,
      padding: '6px 0', borderBottom: '1px solid #f1f5f9',
    }}>
      <span style={{ fontSize: 14, lineHeight: 1.4 }}>{SEV_ICONS[regra.severidade]}</span>
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#1e3a5f' }}>{regra.regraNome}</div>
        <div style={{ fontSize: 11, color: SEV_COLORS[regra.severidade] }}>{regra.mensagem}</div>
      </div>
    </div>
  )
}

const cardStyle: React.CSSProperties = {
  background: '#fff', borderRadius: 12,
  padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
}
const titleStyle: React.CSSProperties = {
  margin: 0, fontSize: 14, fontWeight: 700, color: '#1e3a5f',
}
