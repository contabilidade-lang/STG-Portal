import React, { useState } from 'react'
import type { DecisaoSubscricao, RegraAplicada } from '../../types/Subscricao'
import { fmtBRL } from '../../utils/format'
import { MOCK_USERS } from '../../mocks/users.mock'

const ALCADA_VALOR = 50_000

interface Props {
  cotacaoId: string
  premioEstimado?: number
  regras: RegraAplicada[]
  onDecisao(decisao: DecisaoSubscricao): Promise<void>
}

// ─── Modal genérico ───────────────────────────────────────────────────────────

function Modal({ title, onClose, children }: {
  title: string; onClose(): void; children: React.ReactNode
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: '1.5rem',
        width: 520, maxWidth: '92vw', maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 24px 64px rgba(0,0,0,0.2)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1e3a5f' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94a3b8' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

const supervisores = MOCK_USERS.filter(u => u.role === 'backoffice' || u.role === 'admin')

type ModalTipo = 'aceitar' | 'agravo' | 'franquia' | 'complemento' | 'encaminhar' | 'recusar' | null

export function PainelDecisao({ cotacaoId, premioEstimado = 0, regras, onDecisao }: Props) {
  const [modal, setModal] = useState<ModalTipo>(null)
  const [loading, setLoading] = useState(false)

  // Estado dos formulários
  const [agravo, setAgravo] = useState(5)
  const [agravoJust, setAgravoJust] = useState('')
  const [novaFranquia, setNovaFranquia] = useState(10_000)
  const [franquiaJust, setFranquiaJust] = useState('')
  const [docsCompl, setDocsCompl] = useState<string[]>([])
  const [complObs, setComplObs] = useState('')
  const [supervisor, setSupervisor] = useState(supervisores[0]?.id ?? '')
  const [encaminharMotivo, setEncaminharMotivo] = useState('')
  const [recusarMotivo, setRecusarMotivo] = useState('')
  const [recusarInterno, setRecusarInterno] = useState('')

  const blockers = regras.filter(r => r.severidade === 'blocker')
  const hasBlocker = blockers.length > 0
  const premioAlto = premioEstimado > ALCADA_VALOR

  const doc_options = [
    'Licença ambiental CETESB',
    'Laudo NR-13',
    'Histórico de sinistros (5 anos)',
    'ANTT atualizada',
    'Balanço financeiro',
    'Laudo técnico dos equipamentos',
    'Certificado de rastreamento',
    'Declaração do contador',
  ]

  async function executar(decisao: DecisaoSubscricao) {
    setLoading(true)
    try {
      await onDecisao(decisao)
      setModal(null)
    } finally {
      setLoading(false)
    }
  }

  const btnBase: React.CSSProperties = {
    border: 'none', borderRadius: 10, padding: '14px 16px',
    cursor: 'pointer', fontSize: 13, fontWeight: 600,
    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
    textAlign: 'left', transition: 'opacity 0.15s',
  }

  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
      <h3 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#1e3a5f' }}>✅ Painel de Decisão</h3>
      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 16 }}>
        Alçada subscritor: {fmtBRL(ALCADA_VALOR)}
        {premioAlto && <span style={{ color: '#f59e0b', marginLeft: 8 }}>⚠️ Prêmio acima da alçada</span>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* Aceitar */}
        <button
          style={{ ...btnBase, background: hasBlocker ? '#f1f5f9' : '#dcfce7', color: hasBlocker ? '#94a3b8' : '#15803d', opacity: loading ? 0.7 : 1 }}
          onClick={() => !hasBlocker && setModal('aceitar')}
          disabled={hasBlocker || loading}
          title={hasBlocker ? `Bloqueado: ${blockers.map(b => b.regraNome).join(', ')}` : ''}
        >
          ✅ Aceitar como cotado
          {hasBlocker && <span style={{ fontSize: 10, marginLeft: 'auto' }}>Bloqueado</span>}
        </button>

        {/* Agravo */}
        <button
          style={{ ...btnBase, background: '#fffbeb', color: '#92400e', opacity: loading ? 0.7 : 1 }}
          onClick={() => setModal('agravo')}
          disabled={loading}
        >
          ⚠️ Aceitar com agravo de prêmio
        </button>

        {/* Franquia */}
        <button
          style={{ ...btnBase, background: '#f0f9ff', color: '#0369a1', opacity: loading ? 0.7 : 1 }}
          onClick={() => setModal('franquia')}
          disabled={loading}
        >
          🔧 Ajustar franquia
        </button>

        {/* Complemento */}
        <button
          style={{ ...btnBase, background: '#f5f3ff', color: '#6d28d9', opacity: loading ? 0.7 : 1 }}
          onClick={() => setModal('complemento')}
          disabled={loading}
        >
          📄 Solicitar documentação complementar
        </button>

        {/* Encaminhar */}
        <button
          style={{ ...btnBase, background: '#f0fdf4', color: '#166534', opacity: loading ? 0.7 : 1 }}
          onClick={() => setModal('encaminhar')}
          disabled={loading}
        >
          👥 Encaminhar para supervisor
        </button>

        {/* Recusar */}
        <button
          style={{ ...btnBase, background: '#fef2f2', color: '#b91c1c', opacity: loading ? 0.7 : 1 }}
          onClick={() => setModal('recusar')}
          disabled={loading}
        >
          ❌ Recusar
        </button>
      </div>

      {/* ── Modais ──────────────────────────────────────────────────────────── */}

      {modal === 'aceitar' && (
        <Modal title="✅ Confirmar aceite" onClose={() => setModal(null)}>
          <p style={{ fontSize: 13, color: '#475569', marginBottom: 20 }}>
            Aceitar a cotação como cotada, sem ajustes. O corretor será notificado.
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button onClick={() => setModal(null)} style={btnSecondary}>Cancelar</button>
            <button onClick={() => executar({ tipo: 'aceitar' })} disabled={loading} style={btnPrimary}>
              {loading ? 'Processando…' : 'Confirmar aceite'}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'agravo' && (
        <Modal title="⚠️ Aceitar com agravo" onClose={() => setModal(null)}>
          <label style={labelStyle}>Percentual de agravo</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <input type="range" min={1} max={30} value={agravo} onChange={e => setAgravo(+e.target.value)} style={{ flex: 1 }} />
            <span style={{ fontWeight: 800, fontSize: 18, color: '#1e3a5f', minWidth: 40 }}>+{agravo}%</span>
          </div>
          {agravo > 10 && (
            <>
              <label style={labelStyle}>Justificativa obrigatória (agravo &gt; 10%)</label>
              <textarea
                value={agravoJust}
                onChange={e => setAgravoJust(e.target.value)}
                placeholder="Descreva o motivo do agravo elevado…"
                rows={3}
                style={textareaStyle}
              />
            </>
          )}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={() => setModal(null)} style={btnSecondary}>Cancelar</button>
            <button
              onClick={() => executar({ tipo: 'aceitar_com_agravo', percentualAgravo: agravo, justificativa: agravoJust || `Agravo de ${agravo}% aplicado conforme análise de risco.` })}
              disabled={loading || (agravo > 10 && !agravoJust.trim())}
              style={btnPrimary}
            >
              {loading ? 'Processando…' : `Confirmar agravo +${agravo}%`}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'franquia' && (
        <Modal title="🔧 Ajustar franquia" onClose={() => setModal(null)}>
          <label style={labelStyle}>Nova franquia (R$)</label>
          <input
            type="number" value={novaFranquia} min={0} step={1000}
            onChange={e => setNovaFranquia(+e.target.value)}
            style={{ ...textareaStyle, height: 40, resize: 'none', marginBottom: 12 }}
          />
          <label style={labelStyle}>Justificativa</label>
          <textarea
            value={franquiaJust}
            onChange={e => setFranquiaJust(e.target.value)}
            placeholder="Motivo do ajuste de franquia…"
            rows={3}
            style={textareaStyle}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={() => setModal(null)} style={btnSecondary}>Cancelar</button>
            <button
              onClick={() => executar({ tipo: 'ajustar_franquia', novaFranquia, justificativa: franquiaJust || 'Franquia ajustada.' })}
              disabled={loading || !franquiaJust.trim()}
              style={btnPrimary}
            >
              {loading ? 'Processando…' : 'Confirmar ajuste'}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'complemento' && (
        <Modal title="📄 Solicitar documentação" onClose={() => setModal(null)}>
          <label style={labelStyle}>Documentos necessários</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
            {doc_options.map(d => (
              <label key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={docsCompl.includes(d)}
                  onChange={e => setDocsCompl(prev => e.target.checked ? [...prev, d] : prev.filter(x => x !== d))}
                />
                {d}
              </label>
            ))}
          </div>
          <label style={labelStyle}>Observação</label>
          <textarea
            value={complObs}
            onChange={e => setComplObs(e.target.value)}
            placeholder="Prazo ou instrução adicional…"
            rows={3}
            style={textareaStyle}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={() => setModal(null)} style={btnSecondary}>Cancelar</button>
            <button
              onClick={() => executar({ tipo: 'solicitar_complemento', documentos: docsCompl, observacao: complObs })}
              disabled={loading || docsCompl.length === 0}
              style={btnPrimary}
            >
              {loading ? 'Processando…' : `Solicitar ${docsCompl.length} documento(s)`}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'encaminhar' && (
        <Modal title="👥 Encaminhar para supervisor" onClose={() => setModal(null)}>
          <label style={labelStyle}>Supervisor</label>
          <select value={supervisor} onChange={e => setSupervisor(e.target.value)} style={selectStyle}>
            {supervisores.map(u => (
              <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
            ))}
          </select>
          <label style={{ ...labelStyle, marginTop: 12 }}>Motivo</label>
          <textarea
            value={encaminharMotivo}
            onChange={e => setEncaminharMotivo(e.target.value)}
            placeholder="Por que está encaminhando para supervisor?"
            rows={3}
            style={textareaStyle}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={() => setModal(null)} style={btnSecondary}>Cancelar</button>
            <button
              onClick={() => executar({ tipo: 'encaminhar_supervisor', supervisorId: supervisor, motivo: encaminharMotivo })}
              disabled={loading || !encaminharMotivo.trim()}
              style={btnPrimary}
            >
              {loading ? 'Processando…' : 'Encaminhar'}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'recusar' && (
        <Modal title="❌ Recusar cotação" onClose={() => setModal(null)}>
          <label style={labelStyle}>Motivo (comunicado ao corretor)</label>
          <textarea
            value={recusarMotivo}
            onChange={e => setRecusarMotivo(e.target.value)}
            placeholder="Motivo que será enviado ao corretor…"
            rows={3}
            style={textareaStyle}
          />
          <label style={{ ...labelStyle, marginTop: 12 }}>Motivo interno (só backoffice)</label>
          <textarea
            value={recusarInterno}
            onChange={e => setRecusarInterno(e.target.value)}
            placeholder="Análise interna (não enviada ao corretor)…"
            rows={3}
            style={textareaStyle}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={() => setModal(null)} style={btnSecondary}>Cancelar</button>
            <button
              onClick={() => executar({ tipo: 'recusar', motivo: recusarMotivo, motivoInterno: recusarInterno || undefined })}
              disabled={loading || !recusarMotivo.trim()}
              style={{ ...btnPrimary, background: '#dc2626' }}
            >
              {loading ? 'Processando…' : 'Confirmar recusa'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6,
}
const textareaStyle: React.CSSProperties = {
  width: '100%', border: '1px solid #e2e8f0', borderRadius: 8,
  padding: '8px 10px', fontSize: 13, resize: 'vertical',
  fontFamily: 'inherit', boxSizing: 'border-box',
}
const selectStyle: React.CSSProperties = {
  width: '100%', border: '1px solid #e2e8f0', borderRadius: 8,
  padding: '8px 10px', fontSize: 13, fontFamily: 'inherit',
}
const btnPrimary: React.CSSProperties = {
  background: '#1e3a5f', color: '#fff', border: 'none',
  borderRadius: 8, padding: '10px 20px', fontSize: 13,
  fontWeight: 600, cursor: 'pointer',
}
const btnSecondary: React.CSSProperties = {
  background: '#f1f5f9', color: '#374151', border: 'none',
  borderRadius: 8, padding: '10px 20px', fontSize: 13,
  fontWeight: 600, cursor: 'pointer',
}
