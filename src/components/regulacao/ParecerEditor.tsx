import React, { useState, useEffect } from 'react'
import type { ParecerTecnico } from '../../types/Regulacao'
import { salvarParecer } from '../../services/regulacao.service'

interface Props {
  sinistroId: string
  parecer: ParecerTecnico | null
  isBackoffice: boolean
  onSalvo(): void
}

export function ParecerEditor({ sinistroId, parecer, isBackoffice, onSalvo }: Props) {
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [conclusao, setConclusao] = useState<ParecerTecnico['conclusao']>(parecer?.conclusao ?? 'procedente')
  const [texto, setTexto] = useState(parecer?.textoRico ?? '')
  const [recomendacao, setRecomendacao] = useState(parecer?.recomendacao ?? '')
  const [status, setStatus] = useState<ParecerTecnico['status']>(parecer?.status ?? 'rascunho')

  useEffect(() => {
    if (parecer) {
      setConclusao(parecer.conclusao)
      setTexto(parecer.textoRico)
      setRecomendacao(parecer.recomendacao)
      setStatus(parecer.status)
    }
  }, [parecer])

  async function handleSalvar(novoStatus: ParecerTecnico['status']) {
    setLoading(true)
    try {
      await salvarParecer(sinistroId, {
        conclusao,
        textoRico: texto,
        recomendacao,
        status: novoStatus,
      })
      setStatus(novoStatus)
      setEditing(false)
      onSalvo()
    } finally {
      setLoading(false)
    }
  }

  const CONCL_COLORS: Record<ParecerTecnico['conclusao'], string> = {
    procedente:   '#22c55e',
    parcial:      '#f59e0b',
    improcedente: '#ef4444',
  }

  if (!editing && parecer) {
    return (
      <div style={{ background: '#fff', borderRadius: 12, padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1e3a5f' }}>📝 Parecer Técnico</h4>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{
              padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 700,
              background: parecer.status === 'emitido' ? '#dcfce7' : '#fef3c7',
              color: parecer.status === 'emitido' ? '#166534' : '#92400e',
            }}>
              {parecer.status === 'emitido' ? '✅ Emitido' : '📋 Rascunho'}
            </span>
            {isBackoffice && (
              <button onClick={() => setEditing(true)} style={btnSmall}>✏️ Editar</button>
            )}
          </div>
        </div>
        <div style={{ marginBottom: 8 }}>
          <span style={{
            padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 700,
            background: CONCL_COLORS[parecer.conclusao] + '22',
            color: CONCL_COLORS[parecer.conclusao],
          }}>
            {parecer.conclusao === 'procedente' ? 'Procedente' : parecer.conclusao === 'improcedente' ? 'Improcedente' : 'Parcialmente procedente'}
          </span>
        </div>
        <div style={{ fontSize: 12, color: '#374151', whiteSpace: 'pre-wrap', marginBottom: 10, lineHeight: 1.6 }}>
          {parecer.textoRico}
        </div>
        <div style={{ background: '#f8fafc', borderRadius: 6, padding: '6px 10px', fontSize: 12, color: '#64748b' }}>
          <strong>Recomendação:</strong> {parecer.recomendacao}
        </div>
        <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 8 }}>
          Emitido em {new Date(parecer.emitidoEm).toLocaleDateString('pt-BR')}
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1e3a5f' }}>
          📝 {parecer ? 'Editar' : 'Novo'} Parecer Técnico
        </h4>
        {parecer && (
          <button onClick={() => setEditing(false)} style={btnSmall}>← Cancelar</button>
        )}
      </div>

      {!isBackoffice ? (
        <div style={{ color: '#94a3b8', fontSize: 13, fontStyle: 'italic' }}>
          Parecer técnico pendente de elaboração pelo backoffice.
        </div>
      ) : (
        <>
          <label style={labelSt}>Conclusão</label>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {(['procedente', 'parcial', 'improcedente'] as const).map(c => (
              <label key={c} style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px',
                borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                background: conclusao === c ? CONCL_COLORS[c] + '22' : '#f8fafc',
                border: `1px solid ${conclusao === c ? CONCL_COLORS[c] : '#e2e8f0'}`,
                color: conclusao === c ? CONCL_COLORS[c] : '#64748b',
              }}>
                <input type="radio" name="conclusao" value={c} checked={conclusao === c} onChange={() => setConclusao(c)} style={{ display: 'none' }} />
                {c === 'procedente' ? 'Procedente' : c === 'improcedente' ? 'Improcedente' : 'Parcial'}
              </label>
            ))}
          </div>

          <label style={labelSt}>Texto do parecer</label>
          <textarea
            value={texto}
            onChange={e => setTexto(e.target.value)}
            placeholder="Descreva a análise técnica, fundamentos legais, evidências analisadas…"
            rows={8}
            style={{ ...textaSt, fontFamily: 'monospace' }}
          />

          <label style={{ ...labelSt, marginTop: 10 }}>Recomendação final</label>
          <textarea
            value={recomendacao}
            onChange={e => setRecomendacao(e.target.value)}
            placeholder="Descreva a ação recomendada (ex: aprovação no valor de R$X)"
            rows={3}
            style={textaSt}
          />

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 14 }}>
            <button
              onClick={() => handleSalvar('rascunho')}
              disabled={loading || !texto.trim()}
              style={btnSecondary}
            >
              {loading ? '…' : '💾 Salvar rascunho'}
            </button>
            <button
              onClick={() => handleSalvar('emitido')}
              disabled={loading || !texto.trim() || !recomendacao.trim()}
              style={btnPrimary}
            >
              {loading ? 'Processando…' : '📤 Emitir parecer final'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

const labelSt: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }
const textaSt: React.CSSProperties = { width: '100%', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 10px', fontSize: 12, resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' as const }
const btnSmall: React.CSSProperties = { background: 'none', border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer', color: '#64748b' }
const btnPrimary: React.CSSProperties = { background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }
const btnSecondary: React.CSSProperties = { background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }
