import React, { useState, useEffect } from 'react'
import type { CalculoIndenizacao } from '../../types/Regulacao'
import { fmtBRL } from '../../utils/format'
import { salvarCalculo } from '../../services/regulacao.service'

interface Props {
  sinistroId: string
  lmiApolice: number
  valorReserva: number
  franquiaOriginal: number
  calculo: CalculoIndenizacao | null
  isBackoffice: boolean
  onAtualizado(): void
}

export function CalculoIndenizacaoCard({
  sinistroId, lmiApolice, valorReserva, franquiaOriginal,
  calculo, isBackoffice, onAtualizado,
}: Props) {
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)

  // Formulário
  const [valorReclamado, setValorReclamado] = useState(calculo?.valorReclamado ?? valorReserva)
  const [franquia, setFranquia] = useState(calculo?.franquiaAplicada ?? franquiaOriginal)
  const [copart, setCopart] = useState(calculo?.coparticipacao ?? 0)
  const [deprec, setDeprec] = useState(calculo?.depreciacao ?? 0)

  useEffect(() => {
    if (calculo) {
      setValorReclamado(calculo.valorReclamado)
      setFranquia(calculo.franquiaAplicada)
      setCopart(calculo.coparticipacao)
      setDeprec(calculo.depreciacao)
    }
  }, [calculo])

  const valorFinal = Math.max(0, valorReclamado - franquia - copart - deprec)

  async function handleSalvar() {
    setLoading(true)
    try {
      await salvarCalculo(sinistroId, {
        lmi: lmiApolice,
        valorReclamado,
        franquiaAplicada: franquia,
        coparticipacao: copart,
        depreciacao: deprec,
        ajustes: calculo?.ajustes ?? [],
        valorIndenizacaoFinal: valorFinal,
      })
      setEditing(false)
      onAtualizado()
    } finally {
      setLoading(false)
    }
  }

  const c = editing ? null : calculo

  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1e3a5f' }}>💰 Cálculo de Indenização</h4>
        {isBackoffice && !editing && (
          <button onClick={() => setEditing(true)} style={btnSmall}>✏️ Editar</button>
        )}
      </div>

      {editing ? (
        /* Editor */
        <div>
          <Row label="LMI da apólice" value={fmtBRL(lmiApolice)} muted />
          <EditRow label="Valor reclamado" value={valorReclamado} onChange={setValorReclamado} />
          <EditRow label="Franquia aplicada" value={franquia} onChange={setFranquia} negative />
          <EditRow label="Coparticipação" value={copart} onChange={setCopart} negative />
          <EditRow label="Depreciação" value={deprec} onChange={setDeprec} negative />
          <div style={{ borderTop: '2px solid #1e3a5f', paddingTop: 8, marginTop: 8 }}>
            <Row label="VALOR FINAL" value={fmtBRL(valorFinal)} bold color={valorFinal > 0 ? '#1e3a5f' : '#ef4444'} />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
            <button onClick={() => setEditing(false)} style={btnSecondary}>Cancelar</button>
            <button onClick={handleSalvar} disabled={loading} style={btnPrimary}>
              {loading ? 'Salvando…' : 'Salvar cálculo'}
            </button>
          </div>
        </div>
      ) : (
        /* Leitura */
        <div>
          <Row label="LMI da apólice" value={fmtBRL(c?.lmi ?? lmiApolice)} muted />
          <Row label="Valor reclamado" value={fmtBRL(c?.valorReclamado ?? valorReserva)} />
          <Row label="Franquia" value={`- ${fmtBRL(c?.franquiaAplicada ?? franquiaOriginal)}`} color="#ef4444" />
          {(c?.coparticipacao ?? 0) > 0 && <Row label="Coparticipação" value={`- ${fmtBRL(c!.coparticipacao)}`} color="#ef4444" />}
          {(c?.depreciacao ?? 0) > 0 && <Row label="Depreciação" value={`- ${fmtBRL(c!.depreciacao)}`} color="#ef4444" />}
          <div style={{ borderTop: '2px solid #1e3a5f', paddingTop: 8, marginTop: 8 }}>
            <Row
              label="VALOR FINAL"
              value={fmtBRL(c?.valorIndenizacaoFinal ?? Math.max(0, valorReserva - franquiaOriginal))}
              bold color="#1e3a5f"
            />
          </div>
          {c && (
            <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 8 }}>
              Calculado em {new Date(c.calculadoEm).toLocaleDateString('pt-BR')}
            </div>
          )}
          {!c && isBackoffice && (
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 8, fontStyle: 'italic' }}>
              Cálculo preliminar. Clique em Editar para ajustar.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Row({ label, value, bold, color, muted }: {
  label: string; value: string; bold?: boolean; color?: string; muted?: boolean
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 12, borderBottom: '1px solid #f8fafc' }}>
      <span style={{ color: muted ? '#94a3b8' : '#64748b' }}>{label}</span>
      <span style={{ fontWeight: bold ? 800 : 600, color: color ?? '#374151', fontSize: bold ? 15 : 12 }}>{value}</span>
    </div>
  )
}

function EditRow({ label, value, onChange, negative }: {
  label: string; value: number; onChange(v: number): void; negative?: boolean
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid #f8fafc', gap: 8 }}>
      <span style={{ fontSize: 12, color: '#64748b', flex: 1 }}>{negative ? '- ' : ''}{label}</span>
      <input
        type="number" value={value} min={0} step={100}
        onChange={e => onChange(+e.target.value)}
        style={{ width: 120, border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 8px', fontSize: 12, textAlign: 'right' }}
      />
    </div>
  )
}

const btnSmall: React.CSSProperties = { background: 'none', border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer', color: '#64748b' }
const btnPrimary: React.CSSProperties = { background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }
const btnSecondary: React.CSSProperties = { background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }
