import React, { useState } from 'react'
import type { EventoRegulacaoFase7, EtapaRegulacao } from '../../types/Regulacao'
import { ETAPA_LABELS, ETAPA_ORDEM } from '../../types/Regulacao'
import { fmtDate } from '../../utils/format'
import { DesignarPeritoModal } from './DesignarPeritoModal'
import { adicionarEvento } from '../../services/regulacao.service'

interface Props {
  sinistroId: string
  eventos: EventoRegulacaoFase7[]
  isBackoffice: boolean
  onEventoAdicionado(): void
}

export function TimelineEditor({ sinistroId, eventos, isBackoffice, onEventoAdicionado }: Props) {
  const [showAdd, setShowAdd] = useState(false)
  const [showPerito, setShowPerito] = useState(false)
  const [etapa, setEtapa] = useState<EtapaRegulacao>('documentacao_solicitada')
  const [descricao, setDescricao] = useState('')
  const [obsTenica, setObsTecnica] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleAdd() {
    if (!descricao.trim()) return
    setLoading(true)
    try {
      await adicionarEvento(sinistroId, {
        etapa,
        descricao: descricao.trim(),
        observacaoTecnica: obsTenica.trim() || undefined,
        documentosVinculados: [],
      })
      setShowAdd(false)
      setDescricao('')
      setObsTecnica('')
      onEventoAdicionado()
    } finally {
      setLoading(false)
    }
  }

  const ETAPA_ICONS: Partial<Record<EtapaRegulacao, string>> = {
    aviso_recebido: '📥',
    documentacao_solicitada: '📋',
    documentacao_completa: '✅',
    perito_designado: '🔍',
    vistoria_realizada: '🏠',
    orcamento_recebido: '💰',
    parecer_final: '📝',
    aprovado: '✅',
    negado: '❌',
    pago: '💸',
  }

  return (
    <div>
      {/* Header */}
      {isBackoffice && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <button
            onClick={() => setShowAdd(v => !v)}
            style={{ ...btnStyle, background: '#1e3a5f', color: '#fff' }}
          >
            + Nova etapa
          </button>
          <button
            onClick={() => setShowPerito(true)}
            style={{ ...btnStyle, background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' }}
          >
            🔍 Designar perito/prestador
          </button>
        </div>
      )}

      {/* Form nova etapa */}
      {showAdd && (
        <div style={{ background: '#f8fafc', borderRadius: 12, padding: '1rem', marginBottom: 16, border: '1px solid #e2e8f0' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 700, color: '#1e3a5f' }}>Nova etapa de regulação</h4>
          <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={labelSt}>Etapa</label>
              <select value={etapa} onChange={e => setEtapa(e.target.value as EtapaRegulacao)} style={selectSt}>
                {ETAPA_ORDEM.map(e => (
                  <option key={e} value={e}>{ETAPA_LABELS[e]}</option>
                ))}
              </select>
            </div>
          </div>
          <label style={labelSt}>Descrição *</label>
          <textarea
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            placeholder="Descreva o que ocorreu nesta etapa…"
            rows={2}
            style={textaSt}
          />
          <label style={{ ...labelSt, marginTop: 8 }}>Observação técnica (interna)</label>
          <textarea
            value={obsTenica}
            onChange={e => setObsTecnica(e.target.value)}
            placeholder="Anotações técnicas visíveis somente ao backoffice…"
            rows={2}
            style={textaSt}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 10 }}>
            <button onClick={() => setShowAdd(false)} style={btnSecondary}>Cancelar</button>
            <button
              onClick={handleAdd}
              disabled={loading || !descricao.trim()}
              style={{ ...btnStyle, background: '#1e3a5f', color: '#fff' }}
            >
              {loading ? 'Salvando…' : 'Salvar etapa'}
            </button>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div style={{ position: 'relative', paddingLeft: 24 }}>
        <div style={{
          position: 'absolute', left: 9, top: 0, bottom: 0, width: 2,
          background: '#e2e8f0', borderRadius: 2,
        }} />

        {eventos.length === 0 ? (
          <div style={{ color: '#94a3b8', fontSize: 13, padding: '1rem 0' }}>
            Nenhum evento registrado ainda.
          </div>
        ) : (
          eventos.map((ev, i) => (
            <div key={ev.id} style={{ position: 'relative', marginBottom: 20 }}>
              {/* Ponto */}
              <div style={{
                position: 'absolute', left: -24, top: 4,
                width: 16, height: 16, borderRadius: '50%',
                background: i === eventos.length - 1 ? '#1e3a5f' : '#e2e8f0',
                border: '2px solid ' + (i === eventos.length - 1 ? '#1e3a5f' : '#cbd5e1'),
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 8,
              }} />

              <div style={{
                background: i === eventos.length - 1 ? '#f0f7ff' : '#fff',
                border: '1px solid ' + (i === eventos.length - 1 ? '#bfdbfe' : '#f1f5f9'),
                borderRadius: 10, padding: '10px 14px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 14 }}>{ETAPA_ICONS[ev.etapa] ?? '●'}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#1e3a5f' }}>
                    {ETAPA_LABELS[ev.etapa]}
                  </span>
                  <span style={{ fontSize: 11, color: '#94a3b8', marginLeft: 'auto' }}>
                    {new Date(ev.dataEvento).toLocaleDateString('pt-BR')}
                  </span>
                </div>

                <div style={{ fontSize: 12, color: '#374151', marginBottom: ev.observacaoTecnica || ev.prestadorNome ? 6 : 0 }}>
                  {ev.descricao}
                </div>

                {ev.prestadorNome && (
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    background: '#ecfdf5', borderRadius: 6, padding: '3px 8px', fontSize: 11, color: '#065f46',
                  }}>
                    🔍 {ev.prestadorNome}
                  </div>
                )}

                {ev.observacaoTecnica && isBackoffice && (
                  <div style={{
                    background: '#fffbeb', borderRadius: 6, padding: '4px 8px',
                    fontSize: 11, color: '#78350f', marginTop: 6,
                    borderLeft: '3px solid #f59e0b',
                  }}>
                    💡 {ev.observacaoTecnica}
                  </div>
                )}

                <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>
                  {ev.responsavelNome}
                </div>
              </div>
            </div>
          ))
        )}

        {/* Próxima etapa placeholder */}
        {isBackoffice && eventos.length > 0 && (
          <div style={{ position: 'relative', paddingLeft: 0 }}>
            <div style={{
              position: 'absolute', left: -24, top: 4,
              width: 16, height: 16, borderRadius: '50%',
              background: '#fff', border: '2px dashed #94a3b8',
            }} />
            <div style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>
              Próxima etapa — aguardando sua ação
            </div>
          </div>
        )}
      </div>

      {showPerito && (
        <DesignarPeritoModal
          sinistroId={sinistroId}
          onClose={() => setShowPerito(false)}
          onDesignado={() => { setShowPerito(false); onEventoAdicionado() }}
        />
      )}
    </div>
  )
}

const btnStyle: React.CSSProperties = {
  border: 'none', borderRadius: 8, padding: '8px 14px',
  fontSize: 12, fontWeight: 600, cursor: 'pointer',
}
const btnSecondary: React.CSSProperties = {
  ...btnStyle, background: '#f1f5f9', color: '#374151',
}
const labelSt: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: 4,
}
const selectSt: React.CSSProperties = {
  width: '100%', border: '1px solid #e2e8f0', borderRadius: 6,
  padding: '6px 8px', fontSize: 12, fontFamily: 'inherit',
}
const textaSt: React.CSSProperties = {
  width: '100%', border: '1px solid #e2e8f0', borderRadius: 6,
  padding: '6px 8px', fontSize: 12, resize: 'vertical',
  fontFamily: 'inherit', boxSizing: 'border-box',
}
