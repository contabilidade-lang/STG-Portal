import React from 'react'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  color?: 'navy' | 'white' | 'sage' | 'terra'
}

const SIZE_MAP = { sm: 14, md: 20, lg: 32 }
const BORDER_MAP = { sm: 2, md: 2, lg: 3 }
const COLOR_MAP = {
  navy:  'var(--stg-navy, #1e3a5f)',
  white: '#ffffff',
  sage:  'var(--stg-sage, #2e7d5e)',
  terra: 'var(--stg-terra, #e56b3b)',
}

export function Spinner({ size = 'md', color = 'navy' }: SpinnerProps) {
  const px = SIZE_MAP[size]
  const border = BORDER_MAP[size]
  const clr = COLOR_MAP[color]

  return (
    <div
      role="status"
      aria-label="Carregando"
      style={{
        width: px,
        height: px,
        border: `${border}px solid ${clr}22`,
        borderTopColor: clr,
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
        flexShrink: 0,
        display: 'inline-block',
      }}
    />
  )
}
