import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function NotFound() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#fafafa', padding: '40px 24px',
    }}>
      <div style={{ maxWidth: 480, width: '100%', textAlign: 'center' }}>

        {/* Número 404 grande */}
        <div style={{
          fontSize: 96, fontWeight: 900, color: '#e5e7eb', lineHeight: 1,
          marginBottom: 8, fontFamily: 'var(--font-display, monospace)',
          letterSpacing: '-4px',
        }}>
          404
        </div>

        {/* Ícone */}
        <div style={{ fontSize: 48, marginBottom: 20 }}>🔍</div>

        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#111827', margin: '0 0 12px' }}>
          Página não encontrada
        </h1>

        <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, margin: '0 0 8px' }}>
          A URL <code style={{
            background: '#f3f4f6', padding: '2px 6px', borderRadius: 4,
            fontSize: 13, fontFamily: 'monospace', color: '#374151',
          }}>{pathname}</code> não existe.
        </p>

        <p style={{ fontSize: 14, color: '#9ca3af', margin: '0 0 32px' }}>
          Verifique se o endereço está correto ou volte ao início.
        </p>

        {/* Ações */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              padding: '10px 24px', borderRadius: 8,
              background: '#fff', color: '#374151',
              border: '1px solid #e5e7eb', cursor: 'pointer', fontSize: 14, fontWeight: 600,
            }}
          >
            ← Voltar
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '10px 24px', borderRadius: 8,
              background: 'var(--stg-navy, #1e3a5f)', color: '#fff',
              border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
            }}
          >
            Ir ao Dashboard
          </button>
        </div>

      </div>
    </div>
  )
}
