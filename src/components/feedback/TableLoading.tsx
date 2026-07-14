import React from 'react'

interface TableLoadingProps {
  rows?: number
  columns?: number
}

export function TableLoading({ rows = 5, columns = 5 }: TableLoadingProps) {
  // Larguras variáveis para parecer mais natural
  const widths = [60, 80, 50, 70, 55, 90, 65, 75, 45, 85]

  return (
    <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
      {/* Header fake */}
      <div style={{
        display: 'flex', gap: 16, padding: '12px 16px',
        borderBottom: '1px solid #f3f4f6', background: '#f9fafb',
      }}>
        {Array.from({ length: columns }, (_, i) => (
          <div
            key={i}
            style={{
              height: 10, borderRadius: 4,
              background: '#e5e7eb',
              width: `${widths[(i * 3) % widths.length]}px`,
              flexShrink: 0,
            }}
          />
        ))}
      </div>

      {/* Rows fake */}
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          style={{
            display: 'flex', gap: 16, padding: '14px 16px', alignItems: 'center',
            borderBottom: row < rows - 1 ? '1px solid #f3f4f6' : 'none',
            animation: 'pulse 1.6s ease-in-out infinite',
            animationDelay: `${row * 0.1}s`,
          }}
        >
          {Array.from({ length: columns }, (_, col) => (
            <div
              key={col}
              style={{
                height: 12, borderRadius: 4,
                background: '#f3f4f6',
                width: `${widths[(row + col * 2) % widths.length]}px`,
                flexShrink: 0,
              }}
            />
          ))}
        </div>
      ))}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}
