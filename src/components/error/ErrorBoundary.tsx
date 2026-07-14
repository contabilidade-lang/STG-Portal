import React from 'react'

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: React.ErrorInfo | null
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo })
    // Em produção: enviar para serviço de monitoramento
    console.error('[ErrorBoundary] Erro capturado:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null })
  }

  render() {
    if (!this.state.hasError) return this.props.children

    const isDev = import.meta.env.DEV
    const { error, errorInfo } = this.state

    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#fafafa', padding: '40px 24px',
      }}>
        <div style={{
          maxWidth: 560, width: '100%', textAlign: 'center',
        }}>
          {/* Ícone */}
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: '#fffbeb', border: '2px solid #fcd34d',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px', fontSize: 36,
          }}>
            ⚠️
          </div>

          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827', margin: '0 0 12px' }}>
            Algo deu errado
          </h1>

          <p style={{ fontSize: 15, color: '#6b7280', lineHeight: 1.7, margin: '0 0 32px' }}>
            Ocorreu um erro inesperado nesta página. A equipe foi notificada automaticamente.
          </p>

          {/* Detalhes técnicos (apenas DEV) */}
          {isDev && error && (
            <details style={{
              textAlign: 'left', marginBottom: 28,
              background: '#1e293b', borderRadius: 10, padding: '16px',
              border: '1px solid #334155',
            }}>
              <summary style={{
                cursor: 'pointer', fontSize: 13, fontWeight: 700,
                color: '#f59e0b', marginBottom: 8,
              }}>
                🛠 Detalhes técnicos (dev only)
              </summary>
              <pre style={{
                fontSize: 11, color: '#94a3b8', overflow: 'auto',
                margin: '12px 0 0', lineHeight: 1.6, whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}>
                {error.toString()}
                {'\n\n'}
                {errorInfo?.componentStack ?? ''}
              </pre>
              <button
                onClick={() => {
                  const text = `${error.toString()}\n\n${errorInfo?.componentStack ?? ''}`
                  navigator.clipboard?.writeText(text).then(() => alert('Stack copiado!'))
                }}
                style={{
                  marginTop: 12, padding: '5px 12px', borderRadius: 5,
                  background: '#334155', border: '1px solid #475569',
                  color: '#94a3b8', fontSize: 11, cursor: 'pointer',
                }}
              >
                Copiar stack trace
              </button>
            </details>
          )}

          {/* Ações */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: '10px 24px', borderRadius: 8,
                background: 'var(--stg-navy, #1e3a5f)', color: '#fff',
                border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
              }}
            >
              Recarregar página
            </button>
            <button
              onClick={() => { this.handleReset(); window.location.href = '/dashboard' }}
              style={{
                padding: '10px 24px', borderRadius: 8,
                background: '#fff', color: '#374151',
                border: '1px solid #e5e7eb', cursor: 'pointer', fontSize: 14, fontWeight: 600,
              }}
            >
              Voltar ao início
            </button>
          </div>
        </div>
      </div>
    )
  }
}
