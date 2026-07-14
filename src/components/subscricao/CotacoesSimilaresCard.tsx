import React from 'react'
import type { CotacaoSimilar } from '../../types/Sinistralidade'
import { fmtBRL, fmtDate } from '../../utils/format'

interface Props {
  similares: CotacaoSimilar[]
  loading?: boolean
}

const RES_COLORS: Record<CotacaoSimilar['resultado'], string> = {
  aprovada:             '#22c55e',
  aprovada_com_agravo:  '#f59e0b',
  recusada:             '#ef4444',
}
const RES_LABELS: Record<CotacaoSimilar['resultado'], string> = {
  aprovada:             'Aprovada',
  aprovada_com_agravo:  'Agravo',
  recusada:             'Recusada',
}

export function CotacoesSimilaresCard({ similares, loading }: Props) {
  const aceitas = similares.filter(s => s.resultado !== 'recusada').length
  const agravos = similares.filter(s => s.resultado === 'aprovada_com_agravo')
  const mediaAgravo = agravos.length > 0
    ? agravos.reduce((s, a) => s + (a.agravoAplicado ?? 0), 0) / agravos.length
    : 0

  return (
    <div style={cardStyle}>
      <h3 style={titleStyle}>⚖️ Cotações Similares Aceitas</h3>

      {loading ? (
        <div style={{ color: '#94a3b8', fontSize: 13 }}>Carregando…</div>
      ) : similares.length === 0 ? (
        <div style={{ color: '#94a3b8', fontSize: 13 }}>Sem cotações similares encontradas.</div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <Stat label="Aceitas" value={`${aceitas}/${similares.length}`} color="#22c55e" />
            {agravos.length > 0 && (
              <Stat label="Média agravo" value={`${mediaAgravo.toFixed(1)}%`} color="#f59e0b" />
            )}
            <Stat label="Recusadas" value={String(similares.length - aceitas)} color="#ef4444" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {similares.map(s => (
              <div key={s.cotacaoId} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '6px 8px', background: '#f8fafc', borderRadius: 6, fontSize: 12,
              }}>
                <div>
                  <span style={{ fontWeight: 600, color: '#1e3a5f' }}>{s.cotacaoNumero}</span>
                  <span style={{ color: '#64748b', marginLeft: 6 }}>{s.seguradoNome.split(' ').slice(0, 2).join(' ')}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {s.premioEstimado && (
                    <span style={{ color: '#64748b' }}>{fmtBRL(s.premioEstimado)}</span>
                  )}
                  <span style={{
                    padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700,
                    background: RES_COLORS[s.resultado] + '22', color: RES_COLORS[s.resultado],
                  }}>
                    {RES_LABELS[s.resultado]}
                    {s.resultado === 'aprovada_com_agravo' && s.agravoAplicado ? ` +${s.agravoAplicado}%` : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ background: color + '11', borderRadius: 8, padding: '6px 10px', flex: 1, textAlign: 'center' }}>
      <div style={{ fontSize: 16, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 10, color: '#64748b' }}>{label}</div>
    </div>
  )
}

const cardStyle: React.CSSProperties = {
  background: '#fff', borderRadius: 12,
  padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
}
const titleStyle: React.CSSProperties = {
  margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: '#1e3a5f',
}
