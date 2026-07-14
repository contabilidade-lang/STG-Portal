import React, { useState, useRef } from 'react'
import { useToast } from '../ToastProvider'
import { eventBus } from '../../services/events/eventBus'
import { useAuth } from '../../contexts/AuthContext'
import type { ExportRequest } from '../../types/Relatorio'

interface Row {
  [key: string]: string | number | boolean | null | undefined
}

interface Props {
  relatorioId: string
  relatorioNome: string
  filtros?: Record<string, unknown>
  getData?: () => Row[]
  /** Rótulo extra (opcional) */
  label?: string
}

function gerarCSV(rows: Row[]): string {
  if (rows.length === 0) return 'Sem dados\n'
  const headers = Object.keys(rows[0])
  const headerLine = headers.join(';')
  const dataLines = rows.map(r =>
    headers.map(h => {
      const v = r[h]
      if (v === null || v === undefined) return ''
      if (typeof v === 'string' && (v.includes(';') || v.includes('"') || v.includes('\n'))) {
        return `"${v.replace(/"/g, '""')}"`
      }
      return String(v)
    }).join(';')
  )
  return [headerLine, ...dataLines].join('\n')
}

function gerarPDFSimples(relatorioNome: string, rows: Row[]): string {
  const now = new Date().toLocaleString('pt-BR')
  const headers = rows.length > 0 ? Object.keys(rows[0]).join(' | ') : ''
  const dataRows = rows.slice(0, 20).map(r =>
    Object.values(r).map(v => String(v ?? '')).join(' | ')
  ).join('\n')

  return `PDF DEMONSTRATIVO — Portal STG
═══════════════════════════════════
Relatório: ${relatorioNome}
Gerado em: ${now}
═══════════════════════════════════

${headers ? `${headers}\n${'─'.repeat(80)}\n${dataRows}` : '(sem dados)'}

═══════════════════════════════════
⚠️ Modo demonstrativo — dados mockados
Este não é um PDF real gerado em produção.
`
}

export function ExportButton({ relatorioId, relatorioNome, filtros = {}, getData, label }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { success } = useToast()
  const { user } = useAuth()
  const ref = useRef<HTMLDivElement>(null)

  async function handleExport(formato: 'xlsx' | 'pdf' | 'csv') {
    setOpen(false)
    setLoading(true)

    const rows = getData ? getData() : [
      { 'Relatório': relatorioNome, 'Formato': formato, 'Data': new Date().toLocaleDateString('pt-BR') }
    ]

    let content: string
    let filename: string
    let mimeType: string

    if (formato === 'pdf') {
      content = gerarPDFSimples(relatorioNome, rows)
      filename = `${relatorioId}_${Date.now()}.txt`
      mimeType = 'text/plain'
    } else {
      content = gerarCSV(rows)
      filename = `${relatorioId}_${Date.now()}.${formato === 'xlsx' ? 'csv' : 'csv'}`
      mimeType = 'text/csv'
    }

    // Simula latência de geração
    await new Promise(r => setTimeout(r, 800))

    // Download automático
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    // Registra em auditoria via eventBus
    const req: ExportRequest = { relatorioId, formato, filtros }
    await eventBus.emit(
      'relatorio.exportado',
      { ...req, relatorioNome, rows: rows.length },
      { tipo: 'apolice', id: relatorioId },
      user?.id ?? 'sistema'
    )

    setLoading(false)
    success(`Exportação ${formato.toUpperCase()} concluída`, { descricao: `${relatorioNome} • ${rows.length} registros` })
  }

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setOpen(o => !o)}
        disabled={loading}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 14px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: 8,
          fontSize: 13,
          fontWeight: 500,
          cursor: loading ? 'not-allowed' : 'pointer',
          color: 'var(--text-primary)',
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? (
          <span style={{ fontSize: 12 }}>Gerando…</span>
        ) : (
          <>
            <span>⬇</span>
            <span>{label ?? 'Exportar'}</span>
            <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>▼</span>
          </>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: 4,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: 8,
          boxShadow: 'var(--shadow-lg)',
          zIndex: 50,
          minWidth: 160,
          overflow: 'hidden',
        }}>
          {(['xlsx', 'pdf', 'csv'] as const).map(fmt => (
            <button
              key={fmt}
              onClick={() => handleExport(fmt)}
              style={{
                display: 'block',
                width: '100%',
                padding: '10px 16px',
                textAlign: 'left',
                background: 'transparent',
                border: 'none',
                fontSize: 13,
                cursor: 'pointer',
                color: 'var(--text-primary)',
                borderBottom: fmt !== 'csv' ? '1px solid var(--border-default)' : 'none',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-page)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              {fmt === 'xlsx' ? '📊' : fmt === 'pdf' ? '📄' : '📝'} {fmt.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {/* Overlay para fechar dropdown */}
      {open && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 49 }}
          onClick={() => setOpen(false)}
        />
      )}
    </div>
  )
}

// ─── Botão "Copiar link" ──────────────────────────────────────────────────────

export function CopyLinkButton() {
  const { success } = useToast()

  function copy() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      success('Link copiado!', { descricao: 'Compartilhe com outros usuários' })
    })
  }

  return (
    <button
      onClick={copy}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 14px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-default)',
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 500,
        cursor: 'pointer',
        color: 'var(--text-primary)',
      }}
    >
      <span>🔗</span>
      <span>Copiar link</span>
    </button>
  )
}
