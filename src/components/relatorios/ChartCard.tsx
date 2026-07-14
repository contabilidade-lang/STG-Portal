import React from 'react'

interface Props {
  title: string
  subtitle?: string
  height?: number
  children: React.ReactNode
  action?: React.ReactNode
}

export function ChartCard({ title, subtitle, height = 280, children, action }: Props) {
  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-default)',
      borderRadius: 12,
      padding: '20px 24px',
      boxShadow: 'var(--shadow-sm)',
      marginBottom: 20,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{title}</div>
          {subtitle && (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{subtitle}</div>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div style={{ height }}>
        {children}
      </div>
    </div>
  )
}
