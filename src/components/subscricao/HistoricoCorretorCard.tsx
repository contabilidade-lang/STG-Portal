import React from 'react'
import type { PerfilCorretor } from '../../types/Sinistralidade'
import { fmtBRL } from '../../utils/format'

interface Props {
  dados: PerfilCorretor | null
  loading?: boolean
}

export function HistoricoCorretorCard({ dados, loading }: Props) {
  return (
    <div style={cardStyle}>
      <h3 style={titleStyle}>👤 Perfil do Corretor</h3>

      {loading ? (
        <div style={{ color: '#94a3b8', fontSize: 13 }}>Carregando…</div>
      ) : dados ? (
        <>
          <InfoRow label="Nome" value={dados.corretorNome} />
          <InfoRow label="Produção 12 meses" value={fmtBRL(dados.producao12m)} />
          <InfoRow label="Apólices ativas" value={String(dados.apolicesAtivas)} />
          <InfoRow label="Taxa de aprovação" value={`${dados.taxaAprovacao}%`}
            color={dados.taxaAprovacao >= 70 ? '#22c55e' : '#f59e0b'} />
          <InfoRow label="Sinistralidade carteira" value={`${dados.sinistralidadeCarteira.toFixed(1)}%`}
            color={dados.sinistralidadeCarteira > 60 ? '#ef4444' : dados.sinistralidadeCarteira > 35 ? '#f59e0b' : '#22c55e'} />
          <InfoRow label="Ranking" value={`#${dados.rankingPosicao} de ${dados.rankingTotal} corretores`} />
        </>
      ) : (
        <div style={{ color: '#94a3b8', fontSize: 13 }}>Sem dados disponíveis</div>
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
