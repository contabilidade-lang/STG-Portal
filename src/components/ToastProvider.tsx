import React, { useEffect, useCallback } from 'react'
import { useNotificationsStore, type Toast } from '../stores/notifications.store'
import { Icon } from './ui/Icon'

// ─── useToast hook ────────────────────────────────────────────────────────────

type ToastOptions = { descricao?: string; duration?: number }
type ToastInput = Omit<Toast, 'id'>

export function useToast() {
  const addToast = useNotificationsStore(s => s.addToast)

  const toast = useCallback((input: ToastInput) => {
    addToast(input)
  }, [addToast])

  const success = useCallback((message: string, opts?: ToastOptions) =>
    addToast({ type: 'success', message, descricao: opts?.descricao, duration: opts?.duration ?? 4000 }),
    [addToast])

  const error = useCallback((message: string, opts?: ToastOptions) =>
    addToast({ type: 'error', message, descricao: opts?.descricao, duration: opts?.duration ?? 6000 }),
    [addToast])

  const warning = useCallback((message: string, opts?: ToastOptions) =>
    addToast({ type: 'warning', message, descricao: opts?.descricao, duration: opts?.duration ?? 5000 }),
    [addToast])

  const info = useCallback((message: string, opts?: ToastOptions) =>
    addToast({ type: 'info', message, descricao: opts?.descricao, duration: opts?.duration ?? 4000 }),
    [addToast])

  return { toast, success, error, warning, info }
}

// ─── Estilos por tipo ─────────────────────────────────────────────────────────

const TYPE_STYLES: Record<Toast['type'], {
  bg: string
  border: string
  color: string
  iconBg: string
  iconColor: string
  icon: 'check' | 'alert' | 'warning' | 'bell'
  label: string
}> = {
  success: {
    bg: '#f0fdf4', border: '#86efac', color: '#14532d',
    iconBg: '#dcfce7', iconColor: '#16a34a',
    icon: 'check', label: 'Sucesso',
  },
  error: {
    bg: '#fef2f2', border: '#fca5a5', color: '#7f1d1d',
    iconBg: '#fee2e2', iconColor: '#dc2626',
    icon: 'alert', label: 'Erro',
  },
  warning: {
    bg: '#fffbeb', border: '#fcd34d', color: '#78350f',
    iconBg: '#fef3c7', iconColor: '#d97706',
    icon: 'warning', label: 'Atenção',
  },
  info: {
    bg: '#eff6ff', border: '#93c5fd', color: '#1e3a5f',
    iconBg: '#dbeafe', iconColor: '#2563eb',
    icon: 'bell', label: 'Info',
  },
}

// ─── Componente de toast individual ───────────────────────────────────────────

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const style = TYPE_STYLES[toast.type]
  const duration = toast.duration ?? 4000

  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), duration)
    return () => clearTimeout(timer)
  }, [toast.id, duration, onRemove])

  return (
    <div
      style={{
        display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
        background: style.bg,
        border: `1px solid ${style.border}`,
        borderRadius: 10,
        padding: '0.875rem 1rem',
        boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        minWidth: 300, maxWidth: 420,
        animation: 'slideInRight 0.25s ease-out',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* barra de progresso */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0,
        height: 3, background: style.border,
        borderRadius: '0 0 0 10px',
        animation: `shrinkBar ${duration}ms linear forwards`,
        width: '100%',
      }} />

      {/* ícone */}
      <div style={{
        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
        background: style.iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: style.iconColor,
      }}>
        <Icon name={style.icon} size={16} />
      </div>

      {/* conteúdo */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 12, color: style.iconColor, marginBottom: 2 }}>
          {style.label}
        </div>
        <div style={{ fontSize: 13, color: style.color, lineHeight: 1.4, fontWeight: 500 }}>
          {toast.message}
        </div>
        {toast.descricao && (
          <div style={{ fontSize: 12, color: style.color, opacity: 0.8, lineHeight: 1.4, marginTop: 2 }}>
            {toast.descricao}
          </div>
        )}
      </div>

      {/* botão fechar */}
      <button
        onClick={() => onRemove(toast.id)}
        style={{
          border: 'none', background: 'none', cursor: 'pointer',
          color: style.color, opacity: 0.5, padding: 2,
          flexShrink: 0, lineHeight: 1,
        }}
        aria-label="Fechar notificação"
      >
        <Icon name="x" size={14} />
      </button>
    </div>
  )
}

// ─── Provider (container) ─────────────────────────────────────────────────────

export function ToastProvider() {
  const { toasts, removeToast } = useNotificationsStore()

  return (
    <>
      {/* Estilos de animação injetados inline */}
      <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes shrinkBar {
          from { width: 100%; }
          to   { width: 0; }
        }
      `}</style>

      {/* Container de toasts */}
      <div
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.625rem',
          pointerEvents: 'none',
        }}
        aria-live="polite"
        aria-label="Notificações"
      >
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: 'all' }}>
            <ToastItem toast={t} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </>
  )
}
