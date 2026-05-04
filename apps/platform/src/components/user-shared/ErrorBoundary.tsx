import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

interface Props {
  fallback?: ReactNode | ((reset: () => void) => ReactNode)
  children: ReactNode
  variant?: 'app' | 'page'
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Vision Platform] ErrorBoundary caught:', error, info)
  }

  reset = () => this.setState({ hasError: false, error: null })

  render() {
    if (!this.state.hasError) return this.props.children

    if (this.props.fallback) {
      return typeof this.props.fallback === 'function'
        ? this.props.fallback(this.reset)
        : this.props.fallback
    }

    const isApp = this.props.variant === 'app'
    return (
      <div
        className={
          isApp
            ? 'flex min-h-screen items-center justify-center p-6'
            : 'flex min-h-[60vh] items-center justify-center p-6'
        }
      >
        <div className="flex max-w-sm flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40">
            <AlertTriangle size={24} className="text-red-500" />
          </div>
          <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-50">
            Something went wrong
          </h2>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            {isApp ? 'The app encountered an error.' : 'This page encountered an error.'}
          </p>
          <Button onClick={() => (isApp ? window.location.reload() : this.reset())} leftIcon={<RefreshCw size={16} />}>
            {isApp ? 'Reload app' : 'Reload page'}
          </Button>
        </div>
      </div>
    )
  }
}
