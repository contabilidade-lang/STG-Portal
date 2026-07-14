import React from 'react'

interface State {
  hasError: boolean
  error: Error | null
  info: React.ErrorInfo | null
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null, info: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, info: null }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary] Erro capturado:', error)
    console.error('[ErrorBoundary] Component stack:', info.componentStack)
    this.setState({ info })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          background: '#12244A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'monospace',
          padding: 32,
        }}>
          <div style={{
            background: '#1e3260',
            border: '1px solid #ff6b6b',
            borderRadius: 12,
            padding: 32,
            maxWidth: 800,
            width: '100%',
          }}>
            <div style={{ color: '#ff6b6b', fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
              ❌ Erro na aplicação
            </div>
            <div style={{ color: '#ffffff', fontSize: 14, marginBottom: 12 }}>
              <strong>Mensagem:</strong> {this.state.error?.message}
            </div>
            <div style={{
              background: '#0a1a35',
              borderRadius: 8,
              padding: 16,
              color: '#ff9999',
              fontSize: 12,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
              maxHeight: 300,
              overflowY: 'auto',
              marginBottom: 16,
            }}>
              {this.state.error?.stack}
            </div>
            {this.state.info && (
              <div style={{
                background: '#0a1a35',
                borderRadius: 8,
                padding: 16,
                color: '#aaaaff',
                fontSize: 12,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                maxHeight: 200,
                overflowY: 'auto',
                marginBottom: 16,
              }}>
                <strong style={{ color: '#ccccff' }}>Component stack:</strong>
                {this.state.info.componentStack}
              </div>
            )}
            <button
              onClick={() => window.location.reload()}
              style={{
                background: '#5F82BE',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                padding: '10px 24px',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              🔄 Recarregar página
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
