import React, { useState, useEffect } from 'react'
import type { Prestador } from '../../types/Regulacao'
import { listPrestadores, designarPerito } from '../../services/regulacao.service'

interface Props {
  sinistroId: string
  onClose(): void
  onDesignado(): void
}

export function DesignarPeritoModal({ sinistroId, onClose, onDesignado }: Props) {
  const [prestadores, setPrestadores] = useState<Prestador[]>([])
  const [selected, setSelected] = useState('')
  const [observacao, setObservacao] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingList, setLoadingList] = useState(true)

  useEffect(() => {
    listPrestadores().then(p => {
      setPrestadores(p)
      if (p.length > 0) setSelected(p[0].id)
      setLoadingList(false)
    })
  }, [])

  const prest = prestadores.find(p => p.id === selected)

  async function handleDesignar() {
    if (!selected) return
    setLoading(true)
    try {
      await designarPerito(sinistroId, selected, observacao || 'Designado para vistoria.')
      onDesignado()
    } finally {
      setLoading(false)
    }
  }

  const TIPO_ICONS: Record<Prestador['tipo'], string> = {
    perito: '🔍', oficina: '🔧', hospital: '🏥', advogado: '⚖️', assistencia: '🚗',
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.5rem', width: 540, maxWidth: '92vw', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1e3a5f' }}>🔍 Designar Perito / Prestador</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94a3b8' }}>×</button>
        </div>

        {loadingList ? (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>Carregando prestadores…</div>
        ) : (
          <>
            <label style={labelSt}>Selecionar prestador</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16, maxHeight: 260, overflowY: 'auto' }}>
              {prestadores.map(p => (
                <label key={p.id} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
                  borderRadius: 8, cursor: 'pointer',
                  background: selected === p.id ? '#eff6ff' : '#f8fafc',
                  border: `1px solid ${selected === p.id ? '#93c5fd' : '#e2e8f0'}`,
                }}>
                  <input type="radio" name="prestador" value={p.id} checked={selected === p.id} onChange={() => setSelected(p.id)} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1e3a5f' }}>
                      {TIPO_ICONS[p.tipo]} {p.nome}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>
                      {p.especialidade} · {p.regiao}
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{p.telefone} · {p.email}</div>
                  </div>
                </label>
              ))}
            </div>

            {prest && (
              <div style={{ background: '#f0f7ff', borderRadius: 8, padding: '8px 12px', marginBottom: 16, fontSize: 12, color: '#1e40af' }}>
                <strong>Selecionado:</strong> {prest.nome} ({prest.tipo}) — {prest.regiao}
              </div>
            )}

            <label style={labelSt}>Observação (opcional)</label>
            <textarea
              value={observacao}
              onChange={e => setObservacao(e.target.value)}
              placeholder="Prazo de vistoria, instruções especiais…"
              rows={3}
              style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 10px', fontSize: 13, resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' as const }}
            />

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={onClose} style={btnSecondary}>Cancelar</button>
              <button onClick={handleDesignar} disabled={loading || !selected} style={btnPrimary}>
                {loading ? 'Designando…' : 'Confirmar designação'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const labelSt: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }
const btnPrimary: React.CSSProperties = { background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }
const btnSecondary: React.CSSProperties = { background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }
