import React from 'react'

interface EmptyStateProps {
  icon?: string          // emoji ou string
  title: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({ icon = '📭', title, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '56px 24px',
        textAlign: 'center',
        background: '#fff',
        borderRadius: 12,
        border: '1px dashed #e5e7eb',
      }}
    >
      <div style={{ fontSize: 48, lineHeight: 1, marginBottom: 16 }}>{icon}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#374151', marginBottom: 6 }}>{title}</div>
      {description && (
        <div style={{ fontSize: 13, color: '#9ca3af', maxWidth: 360, lineHeight: 1.6, marginBottom: action ? 20 : 0 }}>
          {description}
        </div>
      )}
      {action && <div>{action}</div>}
    </div>
  )
}
