import React from 'react'
import { useNavigate } from 'react-router-dom'
import type { SinistralidadeSegurado } from '../../types/Sinistralidade'
import { fmtBRL } from '../../utils/format'

interface Props {
  seguradoId: string
  seguradoNome: string
  apolicesAtuais: number
  dados: SinistralidadeSegurado | null
  loading?: boolean
}

export function HistoricoSeguradoCard({ seguradoId, seguradoNome, apolicesAtuais, dados, loading }: Props) {
  const navigate = useNavigate()

  return (
    <div style={cardStyle}>
      <h3 style={titleStyle}>🏢 Histórico do Segurado</h3>

      {loading ? (
        <div style={{ color: '#94a3b8', fontSize: 13 }}>Carregando…</div>
      ) : (
        <>
          <InfoRow label="Apólices ativas" value={String(apolicesAtuais)} />
          {dados && (
            <>
              <InfoRow label="Sinistralidade 24m" value={`${dados.sinistralidadePct.toFixed(1)}%`}
                color={dados.sinistralidadePct > 60 ? '#ef4444' : dados.sinistralidadePct > 30 ? '#f59e0b' : '#22c55e'} />
              <InfoRow label="Sinistros histórico" value={String(dados.sinistrosContagem)} />
              <InfoRow label="Prêmio total carteira" value={fmtBRL(dados.premioTotal)} />
              <InfoRow label="Indenizações pagas" value={fmtBRL(dados.indenizacoesPagas)} />
              {dados.reservasAtivas > 0 && (
                <InfoRow label="Reservas ativas" value={fmtBRL(dados.reservasAtivas)} color="#f59e0b" />
              )}
            </>
          )}
          <button
            onClick={() => navigate(`/segurados/${seguradoId}`)}
            style={{ ...btnLink, marginTop: 12 }}
          >
            Ver perfil completo →
          </button>
        </>
      )}
    </div>
  )
}

function InfoRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid #f8fafc', fontSize: 12 }}>
      <span style={{ color: '#64748b' }}>{label}</span>
      <span style={{ fontWeight: 600, color: color ?? '#1e3a5f' }}>{value}</span>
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
const btnLink: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer',
  fontSize: 12, color: '#1e3a5f', padding: 0, fontWeight: 600,
}
