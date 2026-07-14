import React, { useState } from 'react'
import { useEventLogStore } from '../stores/eventLog.store'
import type { EventLogEntry } from '../stores/eventLog.store'

// Só renderiza em modo DEV
const IS_DEV = import.meta.env.DEV

function fmtTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  } catch { return iso }
}

// ─── Modal de Log ─────────────────────────────────────────────────────────────

function EventLogModal({ onClose }: { onClose: () => void }) {
  const { entries, clearLog } = useEventLogStore()
  const [copied, setCopied] = useState(false)

  function copyJson() {
    navigator.clipboard.writeText(JSON.stringify(entries, null, 2)).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 9999,
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0 0 80px',
    }}>
      <div style={{
        background: '#0f172a', borderRadius: 16, width: '100%', maxWidth: 700,
        boxShadow: '0 -4px 40px rgba(0,0,0,0.5)', maxHeight: '70vh', display: 'flex', flexDirection: 'column',
        border: '1px solid #1e293b',
      }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 16 }}>⚡</span>
            <span style={{ color: '#e2e8f0', fontWeight: 700, fontSize: 14 }}>EventBus Log</span>
            <span style={{ background: '#1e40af', color: '#93c5fd', fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 20 }}>
              {entries.length} eventos
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={copyJson}
              style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #334155', background: 'transparent', color: '#94a3b8', fontSize: 12, cursor: 'pointer' }}
            >
              {copied ? '✓ Copiado' : '📋 Copiar JSON'}
            </button>
            <button
              onClick={clearLog}
              style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #334155', background: 'transparent', color: '#94a3b8', fontSize: 12, cursor: 'pointer' }}
            >
              🗑 Limpar
            </button>
            <button
              onClick={onClose}
              style={{ padding: '5px 10px', borderRadius: 6, border: 'none', background: 'transparent', color: '#64748b', fontSize: 18, cursor: 'pointer', lineHeight: 1 }}
            >
              ×
            </button>
          </div>
        </div>

        {/* Lista de eventos */}
        <div style={{ flex: 1, overflow: 'auto', padding: '8px 0' }}>
          {entries.length === 0 ? (
            <p style={{ color: '#475569', fontSize: 13, textAlign: 'center', padding: '32px 20px' }}>
              Nenhum evento disparado ainda nesta sessão.
            </p>
          ) : (
            entries.map((entry: EventLogEntry, i) => (
              <div key={entry.event.id} style={{
                padding: '10px 20px', borderBottom: i < entries.length - 1 ? '1px solid #1e293b' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ color: '#64748b', fontSize: 11, fontFamily: 'monospace' }}>{fmtTime(entry.event.disparadoEm)}</span>
                  <code style={{
                    background: '#1e40af20', color: '#60a5fa', fontSize: 12, fontWeight: 700,
                    padding: '1px 8px', borderRadius: 6,
                  }}>
                    {entry.event.tipo}
                  </code>
                  <span style={{ color: '#475569', fontSize: 11 }}>
                    {entry.handlersExecutados} handler{entry.handlersExecutados !== 1 ? 's' : ''}
                  </span>
                  <span style={{ color: '#475569', fontSize: 11 }}>·</span>
                  <span style={{ color: '#475569', fontSize: 11 }}>
                    by <code style={{ color: '#94a3b8' }}>{entry.event.disparadoPor}</code>
                  </span>
                  <span style={{ color: '#475569', fontSize: 11, marginLeft: 'auto' }}>
                    {entry.event.contextoEntidade.tipo} #{entry.event.contextoEntidade.id.slice(0, 8)}
                  </span>
                </div>
                <div style={{ color: '#475569', fontSize: 11, fontFamily: 'monospace', marginLeft: 8 }}>
                  {JSON.stringify(entry.event.payload).slice(0, 120)}…
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Indicador no Rodapé ──────────────────────────────────────────────────────

export function EventBusIndicator() {
  const [open, setOpen] = useState(false)
  const { totalDisparados } = useEventLogStore()

  if (!IS_DEV) return null

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: 12, right: 12, zIndex: 9000,
          background: '#0f172a', color: '#60a5fa', border: '1px solid #1e3a5f',
          borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 600,
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
          boxShadow: '0 2px 12px rgba(0,0,0,0.4)', fontFamily: 'monospace',
        }}
      >
        <span>⚡</span>
        <span>EventBus</span>
        <span style={{
          background: totalDisparados > 0 ? '#1d4ed8' : '#334155',
          color: '#e2e8f0', borderRadius: 20, padding: '1px 7px', fontSize: 11,
          minWidth: 20, textAlign: 'center',
        }}>
          {totalDisparados}
        </span>
      </button>

      {open && <EventLogModal onClose={() => setOpen(false)} />}
    </>
  )
}
