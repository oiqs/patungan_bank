import React from 'react'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'
import { translations } from '../lib/i18n'
import { useBankStore } from '../store/useBankStore'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      const lang = useBankStore.getState().language === 'en' ? 'en' : 'id'
      const dict = translations[lang]
      return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger-ink)] border border-[var(--danger-border)] flex items-center justify-center mb-4">
            <AlertTriangle aria-hidden="true" className="w-8 h-8 stroke-[2]" />
          </div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-1">
            {dict['error.title']}
          </h2>
          <p className="text-xs text-[var(--text-secondary)] max-w-xs mb-6 leading-relaxed">
            {dict['error.desc']}
          </p>

          <div className="flex gap-2 w-full max-w-xs">
            <button
              type="button"
              onClick={this.handleReload}
              className="flex-1 min-h-[44px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-colors"
            >
              <Home aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              {dict['error.home']}
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-colors"
            >
              <RotateCcw aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              {dict['error.refresh']}
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
