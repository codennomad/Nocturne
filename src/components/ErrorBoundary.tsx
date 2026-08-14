import { Component, type ReactNode } from 'react'

/* Converte qualquer erro de render em um fallback legível — nunca tela em branco.
   Sem isto, um throw em qualquer componente desmonta a árvore inteira. */
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error('Nocturne — erro capturado pelo ErrorBoundary:', error)
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '2rem',
            background: '#060608',
            color: '#b8b4ab',
            fontFamily: 'ui-monospace, monospace',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '1.4rem', color: '#e0322d', letterSpacing: '0.1em' }}>
            algo se borrou na página
          </div>
          <p style={{ maxWidth: '28rem', opacity: 0.8, lineHeight: 1.6 }}>
            Um erro impediu o desenho do caderno. Tente recarregar — se persistir, pode ser
            o navegador ou o dispositivo.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              border: '1px solid #3a3934',
              background: 'transparent',
              color: '#b8b4ab',
              padding: '0.5rem 1.25rem',
              borderRadius: '999px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            recarregar
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
