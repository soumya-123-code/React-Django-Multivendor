export default function Loader({ loading = true, label = 'Loading…', rows = 4, skeletonType = 'rows' }) {
  if (!loading) return null
  if (skeletonType === 'bars') {
    return (
      <div className="nest-skeleton">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="nest-skel-bar" style={{ width: `${60 + Math.random() * 40}%` }} />
        ))}
      </div>
    )
  }
  if (skeletonType === 'kpi') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="nest-card" style={{ opacity: 0.92 }}>
            <div className="nest-card-body" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div className="nest-skel-sq" style={{ width: 54, height: 54, borderRadius: 14 }} />
              <div style={{ flex: 1 }}>
                <div className="nest-skel-line short" />
                <div className="nest-skel-line" style={{ marginTop: 8 }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="nest-skeleton">
      <div className="nest-skel-bar" />
      {Array.from({ length: rows }).map((_, n) => (
        <div className="nest-skel-row" key={n}>
          <div className="nest-skel-sq" />
          <div>
            <div className="nest-skel-line" />
            <div className="nest-skel-line short" />
          </div>
        </div>
      ))}
      {label ? (
        <div style={{ textAlign: 'center', padding: '12px 0 0', fontSize: 13, color: 'var(--nest-muted)', fontWeight: 600 }}>{label}</div>
      ) : null}
    </div>
  )
}

export function Spinner({ size = 18 }) {
  return <i className="fas fa-spinner fa-spin" style={{ width: size, height: size }} aria-label="Loading" />
}
