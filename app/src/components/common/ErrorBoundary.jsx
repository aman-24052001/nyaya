import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: '100vh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: '#F7F3EA', color: '#1C1B19',
          fontFamily: "'Inter', sans-serif", padding: '40px', textAlign: 'center',
        }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem',
            letterSpacing: '0.14em', textTransform: 'uppercase',
            color: '#8B1A1A', marginBottom: '14px',
          }}>§ Something went wrong</div>
          <h1 style={{
            fontFamily: "'Source Serif 4', Georgia, serif", fontWeight: 600,
            fontSize: '1.6rem', marginBottom: '12px',
          }}>Nyaya hit an unexpected error.</h1>
          <p style={{ color: '#3A3833', fontSize: '0.92rem', maxWidth: '420px', lineHeight: 1.6, marginBottom: '22px' }}>
            Your drafts in this session are safe. Reload to continue — if this keeps happening, please report it.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem',
              textTransform: 'uppercase', letterSpacing: '0.04em',
              background: '#8B1A1A', color: '#F7F3EA',
              padding: '14px 26px', border: 'none', cursor: 'pointer',
            }}
          >Reload Nyaya</button>
          <details style={{ marginTop: '26px', fontSize: '0.75rem', color: '#6B6859' }}>
            <summary style={{ cursor: 'pointer' }}>Technical detail</summary>
            <pre style={{ textAlign: 'left', marginTop: '10px', whiteSpace: 'pre-wrap', maxWidth: '520px' }}>
              {String(this.state.error?.stack || this.state.error)}
            </pre>
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}
