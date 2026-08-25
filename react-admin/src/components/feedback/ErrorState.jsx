import Button from '../ui/Button'

export default function ErrorState({ title = 'Something went wrong', message, onRetry, details, icon = 'fa-circle-exclamation' }) {
  return (
    <div className="nest-card" style={{ padding: 0, borderColor: 'rgba(229,62,62,0.2)' }}>
      <div className="nest-card-body" style={{
        textAlign: 'center', padding: '48px 28px',
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: 999, margin: '0 auto 18px',
          background: 'rgba(229,62,62,0.1)', color: 'var(--nest-danger)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30,
        }}>
          <i className={`fas ${icon}`} />
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800, color: 'var(--nest-text)' }}>{title}</h3>
        {message ? <p style={{ margin: '0 0 18px', color: 'var(--nest-muted)', lineHeight: 1.6 }}>{message}</p> : null}
        {details ? (
          <pre style={{
            textAlign: 'left', margin: '0 auto 20px', maxWidth: 520,
            padding: 14, background: '#f8f9fb', border: '1px solid var(--nest-border-light)',
            borderRadius: 10, fontSize: 12, overflow: 'auto', color: '#475569',
          }}>{details}</pre>
        ) : null}
        {onRetry ? (
          <Button variant="primary" icon="fa-rotate-right" onClick={onRetry}>Try again</Button>
        ) : null}
      </div>
    </div>
  )
}
