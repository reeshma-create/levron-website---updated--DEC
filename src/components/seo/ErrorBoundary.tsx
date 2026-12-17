import { Component, type ErrorInfo, type ReactNode } from 'react'
import { env } from '@/utils/env'

type Props = { children: ReactNode }
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidMount() {
    const hot = import.meta.hot
    hot?.on('vite:afterUpdate', this.clearError)
  }

  componentWillUnmount() {
    const hot = import.meta.hot
    hot?.off('vite:afterUpdate', this.clearError)
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info)
  }

  clearError = () => {
    if (this.state.error) this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      const detail = env.isDev ? this.state.error.message : 'Please refresh the page or try again shortly.'
      return (
        <div style={{ padding: '2rem', color: '#f5f0e6', background: '#062a20', minHeight: '100vh' }}>
          <h1>Something went wrong</h1>
          <p style={{ whiteSpace: 'pre-wrap' }}>{detail}</p>
          <button
            type="button"
            onClick={this.clearError}
            style={{
              marginTop: '1.25rem',
              marginRight: '0.75rem',
              padding: '0.55rem 1rem',
              border: '1px solid rgba(245, 240, 230, 0.35)',
              background: 'transparent',
              color: '#f5f0e6',
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1.25rem',
              padding: '0.55rem 1rem',
              border: '1px solid rgba(245, 240, 230, 0.35)',
              background: '#f5f0e6',
              color: '#062a20',
              cursor: 'pointer',
            }}
          >
            Reload page
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
