import IconButton from '../ui/IconButton'

export default function Pagination({
  page = 1,
  pageSize = 10,
  total = 0,
  pageCount,
  onChangePage,
  compact = false,
}) {
  const count = pageCount ?? Math.max(1, Math.ceil(total / pageSize))
  const disabledFirst = page <= 1
  const disabledLast = page >= count
  const btn = (i) => (
    <button
      key={i}
      type="button"
      onClick={() => onChangePage?.(i)}
      aria-label={`Go to page ${i}`}
      style={{
        height: 34, minWidth: 34, padding: '0 10px',
        borderRadius: 8,
        border: i === page
          ? '1px solid var(--nest-green)'
          : '1px solid var(--nest-border-light)',
        background: i === page ? 'linear-gradient(180deg, var(--nest-green) 0%, var(--nest-green-dark) 100%)' : '#fff',
        color: i === page ? '#fff' : 'var(--nest-text)',
        fontWeight: 700, fontSize: 13, cursor: 'pointer',
        boxShadow: i === page ? '0 2px 6px rgba(59,183,126,0.35)' : 'none',
      }}
    >{i}</button>
  )
  const pages = []
  if (count <= 7) {
    for (let i = 1; i <= count; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3) pages.push('\u2026')
    const start = Math.max(2, page - 1)
    const end = Math.min(count - 1, page + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    if (page < count - 2) pages.push('\u2026')
    pages.push(count)
  }
  return (
    <div className="nest-pagination" style={{
      display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
      justifyContent: compact ? 'center' : 'space-between',
    }}>
      <div style={{ fontSize: 13, color: 'var(--nest-muted)', fontWeight: 600 }}>
        {total ? `Showing <strong>${(page - 1) * pageSize + 1}</strong>\u2013<strong>${Math.min(page * pageSize, total)}</strong> of <strong>${total}</strong>` : ''}
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <button
          type="button"
          disabled={disabledFirst}
          onClick={() => onChangePage?.(1)}
          title="First page"
          aria-label="First"
          style={{
            height: 34, width: 34, borderRadius: 8,
            border: '1px solid var(--nest-border-light)', background: '#fff',
            color: 'var(--nest-text)', cursor: disabledFirst ? 'not-allowed' : 'pointer',
            opacity: disabledFirst ? 0.5 : 1, fontWeight: 700,
          }}
        ><i className="fas fa-angles-left" /></button>
        <button
          type="button"
          disabled={disabledFirst}
          onClick={() => onChangePage?.(page - 1)}
          title="Previous page"
          aria-label="Previous"
          style={{
            height: 34, width: 34, borderRadius: 8,
            border: '1px solid var(--nest-border-light)', background: '#fff',
            color: 'var(--nest-text)', cursor: disabledFirst ? 'not-allowed' : 'pointer',
            opacity: disabledFirst ? 0.5 : 1, fontWeight: 700,
          }}
        ><i className="fas fa-angle-left" /></button>
        {pages.map((i, idx) => (
          typeof i === 'number' ? btn(i) : <span key={`e${idx}`} style={{ padding: '0 6px', color: 'var(--nest-muted)', fontWeight: 700 }}>\u2026</span>
        ))}
        <button
          type="button"
          disabled={disabledLast}
          onClick={() => onChangePage?.(page + 1)}
          title="Next page"
          aria-label="Next"
          style={{
            height: 34, width: 34, borderRadius: 8,
            border: '1px solid var(--nest-border-light)', background: '#fff',
            color: 'var(--nest-text)', cursor: disabledLast ? 'not-allowed' : 'pointer',
            opacity: disabledLast ? 0.5 : 1, fontWeight: 700,
          }}
        ><i className="fas fa-angle-right" /></button>
        <button
          type="button"
          disabled={disabledLast}
          onClick={() => onChangePage?.(count)}
          title="Last page"
          aria-label="Last"
          style={{
            height: 34, width: 34, borderRadius: 8,
            border: '1px solid var(--nest-border-light)', background: '#fff',
            color: 'var(--nest-text)', cursor: disabledLast ? 'not-allowed' : 'pointer',
            opacity: disabledLast ? 0.5 : 1, fontWeight: 700,
          }}
        ><i className="fas fa-angles-right" /></button>
      </div>
    </div>
  )
}
