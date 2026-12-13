import React from 'react';
import { AlertTriangle, Home, RotateCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Catches unexpected runtime errors and renders a branded recovery screen. */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Uncaught application error:', error, info);
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main
        id="main-content"
        style={{
          minHeight: '100vh',
          background: '#f8fafc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 24px',
          fontFamily: 'var(--font-body)'
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '580px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '18px',
            padding: '44px 36px',
            boxShadow: '0 12px 32px rgba(15, 28, 45, 0.08)'
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#fee2e2',
              color: '#991b1b',
              border: '1px solid #fca5a5',
              borderRadius: '9999px',
              padding: '5px 14px',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: '16px'
            }}
          >
            <AlertTriangle size={14} aria-hidden="true" />
            <span>Unexpected Error</span>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-display, var(--font-heading))',
              fontSize: '32px',
              fontWeight: 800,
              color: '#0f1c2d',
              lineHeight: 1.2,
              margin: '0 0 12px'
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              fontSize: '16px',
              lineHeight: 1.6,
              color: '#334155',
              margin: '0 0 28px'
            }}
          >
            We hit an unexpected issue while loading this page. Reload to try again, or return to the Care4 Associates home page.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#02348d',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '15px',
                padding: '12px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                border: 'none'
              }}
            >
              <RotateCw size={16} aria-hidden="true" />
              <span>Reload Page</span>
            </button>
            <a
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#f1f5f9',
                color: '#0f1c2d',
                border: '1px solid #cbd5e1',
                fontWeight: 600,
                fontSize: '15px',
                padding: '12px 20px',
                borderRadius: '8px',
                textDecoration: 'none'
              }}
            >
              <Home size={16} aria-hidden="true" />
              <span>Go to Home</span>
            </a>
          </div>
        </div>
      </main>
    );
  }
}
