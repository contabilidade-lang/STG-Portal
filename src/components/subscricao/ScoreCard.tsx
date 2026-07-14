import React, { useState } from 'react'
import type { ScoreRisco } from '../../types/Subscricao'

const CAT_COLORS: Record<ScoreRisco['categoria'], string> = {
  'Baixo':       '#22c55e',
  'Médio-Baixo': '#84cc16',
  'Médio-Alto':  '#f59e0b',
  'Alto':        '#ef4444',
  'Crítico':     '#7c3aed',
}

interface Props {
  score: ScoreRisco | null
  loading?: boolean
  onRecalcular?(): void
}

export function ScoreCard({ score, loading, onRecalcular }: Props) {
  const [expandido, setExpandido] = useState(false)

  if (loading) {
    return (
      <div style={cardStyle}>
        <div style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: '2rem' }}>
          Calculando score de risco…
        </div>
      </div>
    )
  }

  if (!score) return null

  const cor = CAT_COLORS[score.categoria]
  const pct = score.scoreTotal

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={titleStyle}>📊 Score de Risco</h3>
        {onRecalcular && (
          <button onClick={onRecalcular} style={btnSmall}>↻ Recalcular</button>
        )}
      </div>

      {/* Score central */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          border: `4px solid ${cor}`,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: cor, lineHeight: 1 }}>{pct}</span>
          <span style={{ fontSize: 10, color: '#64748b' }}>/100</span>
        </div>
        <div>
          <span style={{
            display: 'inline-block', padding: '4px 12px',
            borderRadius: 20, fontSize: 12, fontWeight: 700,
            background: cor + '22', color: cor,
            marginBottom: 4,
          }}>{score.categoria}</span>
          <div style={{ fontSize: 11, color: '#64748b' }}>
            Calculado em {new Date(score.calculadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>

      {/* Barra */}
      <div style={{ height: 10, background: '#f1f5f9', borderRadius: 5, marginBottom: 16, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`, borderRadius: 5,
          background: `linear-gradient(90deg, #22c55e 0%, #f59e0b 50%, #ef4444 80%, #7c3aed 100%)`,
        }} />
      </div>

      {/* Fatores */}
      <button
        onClick={() => setExpandido(v => !v)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#64748b', padding: 0, marginBottom: 8 }}
      >
        {expandido ? '▼' : '▶'} {score.fatores.length} fatores analisados
      </button>

      {expandido && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {score.fatores.map(f => (
            <div key={f.nome} style={{ background: '#f8fafc', borderRadius: 8, padding: '8px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#1e3a5f' }}>{f.nome}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: f.valor > 65 ? '#ef4444' : f.valor > 40 ? '#f59e0b' : '#22c55e' }}>
                  {f.valor}/100
                </span>
              </div>
              <div style={{ height: 4, background: '#e2e8f0', borderRadius: 2, marginBottom: 4 }}>
                <div style={{
                  height: '100%', width: `${f.valor}%`, borderRadius: 2,
                  background: f.valor > 65 ? '#ef4444' : f.valor > 40 ? '#f59e0b' : '#22c55e',
                }} />
              </div>
              <div style={{ fontSize: 11, color: '#64748b' }}>{f.justificativa}</div>
              <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>Peso: {(f.peso * 100).toFixed(0)}%</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const cardStyle: React.CSSProperties = {
  background: '#fff',
  borderRadius: 12,
  padding: '1.25rem',
  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
}
const titleStyle: React.CSSProperties = {
  margin: 0, fontSize: 14, fontWeight: 700, color: '#1e3a5f',
}
const btnSmall: React.CSSProperties = {
  background: 'none', border: '1px solid #e2e8f0',
  borderRadius: 6, padding: '4px 10px', fontSize: 11,
  cursor: 'pointer', color: '#64748b',
}
