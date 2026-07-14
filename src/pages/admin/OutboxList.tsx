import React, { useState, useMemo } from 'react'
import { useOutboxStore } from '../../stores/outbox.store'
import type { OutboxEmail } from '../../stores/outbox.store'
import { eventBus } from '../../services/events/eventBus'
import { EVENT_CATALOG } from '../../services/events/eventCatalog'
import { useToast } from '../../components/ToastProvider'

// ─── Formatação ────────────────────────────────────────────────────────────────

function fmtDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch { return iso }
}

// ─── Modal de Preview ─────────────────────────────────────────────────────────

function EmailPreviewModal({ email, onClose }: { email: OutboxEmail; onClose: () => void }) {
  const [tab, setTab] = useState<'render' | 'html' | 'payload'>('render')
  const toast = useToast()

  function copyHtml() {
    navigator.clipboard.writeText(email.htmlRenderizado).then(() =>
      toast.success('HTML copiado!', { descricao: 'Código HTML copiado para a área de transferência.' })
    )
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px', overflowY: 'auto',
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, width: '100%', maxWidth: 820,
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)', maxHeight: '90vh', display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
              📧 E-mail Outbox
            </div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1e293b' }}>{email.assunto}</h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
              Para: <strong>{email.paraNome}</strong> &lt;{email.para}&gt; &bull; {fmtDateTime(email.enviadoEm)}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#64748b', lineHeight: 1 }}>×</button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, padding: '0 24px', borderBottom: '1px solid #e2e8f0' }}>
          {(['render', 'html', 'payload'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                background: 'none', border: 'none', padding: '12px 16px', fontSize: 13, cursor: 'pointer',
                fontWeight: tab === t ? 600 : 400,
                color: tab === t ? '#1e3a5f' : '#64748b',
                borderBottom: tab === t ? '2px solid #1e3a5f' : '2px solid transparent',
              }}
            >
              {t === 'render' ? '👁 Visualização' : t === 'html' ? '{ } Código HTML' : '📋 Payload'}
            </button>
          ))}
        </div>

        {/* Conteúdo */}
        <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
          {tab === 'render' && (
            <iframe
              srcDoc={email.htmlRenderizado}
              style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: 8, minHeight: 500 }}
              sandbox="allow-same-origin"
              title="Email preview"
            />
          )}
          {tab === 'html' && (
            <pre style={{
              background: '#0f172a', color: '#e2e8f0', padding: 20, borderRadius: 8,
              fontSize: 12, lineHeight: 1.6, overflowX: 'auto', margin: 0,
            }}>
              {email.htmlRenderizado}
            </pre>
          )}
          {tab === 'payload' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                {[
                  ['Event ID', email.eventId],
                  ['Tipo do Evento', email.eventTipo],
                  ['Template', email.templateNome],
                  ['Status', email.status],
                  ['Para', `${email.paraNome} <${email.para}>`],
                  ['Enviado em', fmtDateTime(email.enviadoEm)],
                ].map(([l, v]) => (
                  <div key={l} style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 16px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase' }}>{l}</div>
                    <div style={{ fontSize: 13, color: '#1e293b', fontWeight: 500, fontFamily: 'monospace', wordBreak: 'break-all' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            onClick={copyHtml}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer' }}
          >
            📋 Copiar HTML
          </button>
          <button
            onClick={onClose}
            style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: '#1e3a5f', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Modal de Teste ───────────────────────────────────────────────────────────

function TestEmailModal({ onClose }: { onClose: () => void }) {
  const [selectedEvent, setSelectedEvent] = useState(EVENT_CATALOG[0]?.tipo ?? '')
  const [sending, setSending] = useState(false)
  const toast = useToast()

  async function handleTest() {
    const def = EVENT_CATALOG.find(d => d.tipo === selectedEvent)
    if (!def?.payloadExemplo) {
      toast.warning('Sem payload exemplo', { descricao: 'Este evento não tem payload de exemplo configurado.' })
      return
    }
    setSending(true)
    await eventBus.emit(selectedEvent as never, def.payloadExemplo as never, { tipo: 'apolice', id: 'test-001' }, 'test')
    setSending(false)
    toast.success('Evento disparado!', { descricao: `${selectedEvent} emitido — verifique o outbox abaixo.` })
    onClose()
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }}>
      <div style={{ background: '#fff', borderRadius: 12, width: '100%', maxWidth: 480, padding: 28, boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
        <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: '#1e3a5f' }}>
          ⚡ Disparar evento de teste
        </h3>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
          Tipo de evento
        </label>
        <select
          value={selectedEvent}
          onChange={e => setSelectedEvent(e.target.value)}
          style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, marginBottom: 20 }}
        >
          {EVENT_CATALOG.filter(d => d.templateEmail).map(d => (
            <option key={d.tipo} value={d.tipo}>{d.tipo} — {d.descricao}</option>
          ))}
        </select>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff', fontSize: 13, cursor: 'pointer' }}>
            Cancelar
          </button>
          <button
            onClick={handleTest}
            disabled={sending}
            style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: '#1e3a5f', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', opacity: sending ? 0.7 : 1 }}
          >
            {sending ? 'Disparando...' : '⚡ Disparar'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Página Principal ─────────────────────────────────────────────────────────

export default function OutboxList() {
  const { emails, clear } = useOutboxStore()
  const toast = useToast()

  const [filterTemplate, setFilterTemplate] = useState('')
  const [filterPara, setFilterPara] = useState('')
  const [previewEmail, setPreviewEmail] = useState<OutboxEmail | null>(null)
  const [showTestModal, setShowTestModal] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const templates = useMemo(() => [...new Set(emails.map(e => e.templateNome))], [emails])
  const destinatarios = useMemo(() => [...new Set(emails.map(e => e.para))], [emails])

  const filtered = useMemo(() => {
    let result = [...emails]
    if (filterTemplate) result = result.filter(e => e.templateNome === filterTemplate)
    if (filterPara) result = result.filter(e => e.para === filterPara)
    return result
  }, [emails, filterTemplate, filterPara])

  function handleClear() {
    if (confirmClear) {
      clear()
      setConfirmClear(false)
      toast.success('Outbox limpo', { descricao: 'Todos os e-mails foram removidos do outbox.' })
    } else {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 4000)
    }
  }

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e3a5f', margin: '0 0 4px' }}>
            📤 Outbox de E-mails
            <span style={{ marginLeft: 12, fontSize: 16, color: '#64748b', fontWeight: 400 }}>
              · {emails.length} e-mail{emails.length !== 1 ? 's' : ''} simulado{emails.length !== 1 ? 's' : ''}
            </span>
          </h1>
          <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>Inspect and preview all mock emails generated by the EventBus.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setShowTestModal(true)}
            style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #1e3a5f', background: '#fff', color: '#1e3a5f', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            ⚡ Teste
          </button>
          <button
            onClick={handleClear}
            style={{
              padding: '9px 16px', borderRadius: 8, border: 'none',
              background: confirmClear ? '#dc2626' : '#fff',
              color: confirmClear ? '#fff' : '#dc2626',
              border: '1px solid #dc2626',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
            } as React.CSSProperties}
          >
            {confirmClear ? 'Clique para confirmar' : '🗑 Limpar outbox'}
          </button>
        </div>
      </div>

      {/* Banner informativo */}
      <div style={{
        background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '12px 16px',
        marginBottom: 20, fontSize: 13, color: '#92400e', display: 'flex', gap: 10, alignItems: 'center',
      }}>
        <span style={{ fontSize: 16 }}>⚠️</span>
        <span>
          <strong>Outbox de demonstração.</strong> Nenhum e-mail é realmente enviado.
          Aqui você inspeciona a estrutura, template e conteúdo dos e-mails que o motor de eventos dispararia em produção.
        </span>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <select
          value={filterTemplate}
          onChange={e => setFilterTemplate(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13, minWidth: 200 }}
        >
          <option value="">Todos os templates</option>
          {templates.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select
          value={filterPara}
          onChange={e => setFilterPara(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13, minWidth: 220 }}
        >
          <option value="">Todos os destinatários</option>
          {destinatarios.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {(filterTemplate || filterPara) && (
          <button
            onClick={() => { setFilterTemplate(''); setFilterPara('') }}
            style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', fontSize: 13, cursor: 'pointer', color: '#64748b' }}
          >
            ✕ Limpar filtros
          </button>
        )}
      </div>

      {/* Tabela */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <p style={{ fontSize: 16, fontWeight: 600, margin: '0 0 8px', color: '#64748b' }}>Outbox vazio</p>
          <p style={{ fontSize: 14, margin: 0 }}>Realize ações no portal para ver os e-mails aqui.</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          {/* Header da tabela */}
          <div style={{
            display: 'grid', gridTemplateColumns: '160px 1fr 200px 140px 100px 90px',
            padding: '10px 16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0',
          }}>
            {['Data/Hora', 'Assunto', 'Destinatário', 'Template', 'Evento', 'Ações'].map(h => (
              <span key={h} style={{ fontSize: 12, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{h}</span>
            ))}
          </div>

          {filtered.map((email, i) => (
            <div
              key={email.id}
              style={{
                display: 'grid', gridTemplateColumns: '160px 1fr 200px 140px 100px 90px',
                padding: '12px 16px', borderBottom: i < filtered.length - 1 ? '1px solid #f1f5f9' : 'none',
                alignItems: 'center',
                background: email.status === 'falha_simulada' ? '#fef2f2' : i % 2 === 0 ? '#fff' : '#fafafa',
              }}
            >
              <span style={{ fontSize: 12, color: '#64748b' }}>{fmtDateTime(email.enviadoEm)}</span>
              <div>
                <p style={{ margin: 0, fontSize: 13, color: '#1e293b', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '95%' }}>
                  {email.assunto}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 12, color: '#374151', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{email.paraNome}</p>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{email.para}</p>
              </div>
              <span style={{
                fontSize: 11, background: '#eff6ff', color: '#1d4ed8', padding: '2px 8px',
                borderRadius: 20, fontWeight: 600, whiteSpace: 'nowrap',
              }}>
                {email.templateNome}
              </span>
              <span style={{
                fontSize: 11, background: '#f0fdf4', color: '#166534', padding: '2px 8px',
                borderRadius: 20, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {email.eventTipo.split('.')[1]}
              </span>
              <button
                onClick={() => setPreviewEmail(email)}
                style={{
                  padding: '6px 12px', borderRadius: 6, border: '1px solid #d1d5db',
                  background: '#fff', fontSize: 12, cursor: 'pointer', color: '#374151', fontWeight: 600, whiteSpace: 'nowrap',
                }}
              >
                Ver e-mail
              </button>
            </div>
          ))}
        </div>
      )}

      {previewEmail && <EmailPreviewModal email={previewEmail} onClose={() => setPreviewEmail(null)} />}
      {showTestModal && <TestEmailModal onClose={() => setShowTestModal(false)} />}
    </div>
  )
}
