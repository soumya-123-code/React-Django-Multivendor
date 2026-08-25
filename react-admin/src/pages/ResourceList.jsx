import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api, API_SLUG, LABELS } from '../api'
import { COLUMNS } from '../fields'
import Shell from '../components/Shell'
import { ConfirmModal, EmptyState, SkeletonRows, StatusBadge, imageOf, isImageKey, prettyLabel } from '../ui'

function resolveImageSrc(value) {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'object' && value !== null) {
    if (typeof value.url === 'string') return value.url
    if (typeof value.image === 'string') return value.image
    if (typeof value.thumbnail === 'string') return value.thumbnail
    if (typeof value.src === 'string') return value.src
  }
  if (Array.isArray(value) && value.length) return resolveImageSrc(value[0])
  return ''
}

function isBadge(key, value) {
  return key === 'status' || key === 'admission' || key === 'active' || key === 'PRDISactive' || key === 'is_finished' || key === 'is_active' || key === 'is_staff' || key === 'is_superuser' || typeof value === 'boolean'
}

function formatCellValue(key, value) {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return null
  if (key === 'PRDPrice' || key === 'PRDDiscountPrice' || key === 'amount' || key === 'sub_total' || key === 'discount' || key === 'shipping' || key === 'blance' || key === 'requested' || key === 'request_amount' || key === 'fee' || key === 'factor') {
    if (key === 'factor') return Number(value).toFixed(4)
    return `$${Number(value).toFixed(2)}`
  }
  if (key === 'permissions' && Array.isArray(value)) return `${value.length} permissions`
  if (key === 'rate') return `⭐ ${Number(value).toFixed(1)}`
  if (typeof value === 'object') return JSON.stringify(value)
  const str = String(value)
  if (str.length > 90) return str.slice(0, 87) + '…'
  return str
}

function PageBadge({ totalPages, currentPage, onSelect }) {
  const items = []
  for (let i = 1; i <= Math.min(totalPages, 1); i++) items.push(i)
  return null
}

export default function ResourceList({ overrideSlug }) {
  const { slug: routeSlug } = useParams()
  const slug = overrideSlug || routeSlug
  const apiSlug = API_SLUG[slug] || slug
  const rowId = (row) => row.id ?? row.code
  const [params] = useSearchParams()
  const [rows, setRows] = useState([])
  const [q, setQ] = useState(params.get('search') || params.get('q') || '')
  const [page, setPage] = useState(1)
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(null)
  const perPage = 12

  const load = () => {
    setLoading(true)
    setError('')
    const qs = new URLSearchParams({ page: String(page) })
    if (q.trim()) qs.set('search', q.trim())
    api(`/admin/${apiSlug}/?${qs}`).then((d) => {
      setRows(d.results || (Array.isArray(d) ? d : []))
      setCount(d.count || (d.results || d).length || 0)
    }).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }

  useEffect(() => { setQ(params.get('search') || params.get('q') || ''); setPage(1) }, [slug])
  useEffect(() => { load() }, [slug, page])

  const keys = COLUMNS[slug] || (rows[0] ? Object.keys(rows[0]).filter((k) => k !== 'id' && k !== 'image_url' && !k.endsWith('_id')).slice(0, 6) : [])
  const title = LABELS[`/r/${slug}`] || prettyLabel(slug)
  const singular = title.replace(/s$/, '')
  const totalPages = Math.max(1, Math.ceil(count / perPage))
  const start = count ? (page - 1) * perPage + 1 : 0
  const end = Math.min(page * perPage, count)

  const remove = async () => {
    if (!pending) return
    await api(`/admin/${apiSlug}/${rowId(pending)}/`, { method: 'DELETE' })
    setPending(null)
    load()
  }

  return (
    <Shell title={title}>
      <div className="nest-page-head">
        <div>
          <h2>{title}</h2>
          <p>Total {count} {title.toLowerCase()} {count === 1 ? 'record' : 'records'} found</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="nest-btn nest-btn-ghost"
            onClick={load}
            title="Refresh"
          >
            <i className="fas fa-sync-alt" />
          </button>
          <Link className="nest-btn nest-btn-primary" to={`/r/${slug}/new`}>
            <i className="fas fa-plus" /> New {singular}
          </Link>
        </div>
      </div>

      <div className="nest-card">
        <div className="nest-card-body">
          <form className="nest-toolbar" onSubmit={(e) => { e.preventDefault(); setPage(1); load() }}>
            <div style={{ display: 'flex', flex: 1, minWidth: 220, position: 'relative' }}>
              <i className="fas fa-search" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--nest-muted)', fontSize: 13 }} />
              <input
                className="nest-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={`Search ${title.toLowerCase()} by name, email, title…`}
                style={{ paddingLeft: 40 }}
              />
            </div>
            {q && (
              <button
                type="button"
                className="nest-btn nest-btn-ghost"
                onClick={() => { setQ(''); setPage(1); setTimeout(load, 0) }}
                title="Clear"
              >
                <i className="fas fa-times" />
              </button>
            )}
            <button className="nest-btn nest-btn-primary" type="submit">
              <i className="fas fa-search" /> Search
            </button>
          </form>

          {error ? (
            <div className="nest-alert nest-alert-danger">
              <span><i className="fas fa-exclamation-triangle" style={{ marginRight: 8 }} /> {error}</span>
              <button type="button" className="nest-btn nest-btn-default" onClick={load}>
                <i className="fas fa-redo" /> Retry
              </button>
            </div>
          ) : null}

          {loading ? <SkeletonRows /> : null}

          {!loading && !rows.length ? (
            <EmptyState
              title={q ? `No ${title.toLowerCase()} match "${q}"` : `No ${title.toLowerCase()} yet`}
              text={q ? 'Try a different search term or clear the filter.' : `Add your first ${singular.toLowerCase()} to get started.`}
              action={q ? (
                <button type="button" className="nest-btn nest-btn-ghost" onClick={() => { setQ(''); setPage(1); setTimeout(load, 0) }}>
                  Clear Search
                </button>
              ) : (
                <Link className="nest-btn nest-btn-primary" to={`/r/${slug}/new`}>
                  <i className="fas fa-plus" /> Add First {singular}
                </Link>
              )}
            />
          ) : null}

          {rows.length ? (
            <>
              <div className="nest-table-wrap nest-desktop-only">
                <table className="nest-table">
                  <thead>
                    <tr>
                      <th style={{ width: 60 }}>#</th>
                      {keys.map((k) => <th key={k} style={isImageKey(k) ? { width: 78 } : undefined}>{prettyLabel(k)}</th>)}
                      <th style={{ width: 100 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr key={rowId(row)}>
                        <td style={{ color: 'var(--nest-muted)', fontWeight: 700, fontSize: 12 }}>
                          {start + idx}
                        </td>
                        {keys.map((k, kIdx) => {
                          const cellImgSrc = isImageKey(k) ? resolveImageSrc(row[k]) : (kIdx === 0 ? imageOf(row) : '')
                          return (
                            <td key={k}>
                              {isBadge(k, row[k]) ? (
                                <StatusBadge value={row[k]} />
                              ) : isImageKey(k) ? (
                                cellImgSrc ? (
                                  <a href={cellImgSrc} target="_blank" rel="noreferrer noopener">
                                    <img className="nest-thumb" src={cellImgSrc} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                                  </a>
                                ) : (
                                  <span style={{ color: 'var(--nest-muted)', fontStyle: 'italic' }}>—</span>
                                )
                              ) : kIdx === 0 ? (
                                <div className="nest-name">
                                  {cellImgSrc ? <img className="nest-thumb" src={cellImgSrc} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} /> : null}
                                  <div style={{ minWidth: 0 }}>
                                    <span className="nest-cell-title" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {String(row[k] ?? '—')}
                                    </span>
                                    <span className="nest-cell-sub">ID: {rowId(row)}</span>
                                  </div>
                                </div>
                              ) : (
                                formatCellValue(k, row[k])
                              )}
                            </td>
                          )
                        })}
                        <td>
                          <div className="nest-actions">
                            <Link
                              className="nest-btn nest-btn-edit nest-btn-sm"
                              to={`/r/${slug}/${rowId(row)}`}
                              title={`Edit ${singular}`}
                            >
                              <i className="fas fa-pen" />
                            </Link>
                            <button
                              type="button"
                              className="nest-btn nest-btn-del nest-btn-sm"
                              onClick={() => setPending(row)}
                              title={`Delete ${singular}`}
                            >
                              <i className="fas fa-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="nest-data-cards">
                {rows.map((row) => (
                  <div className="nest-mobile-card" key={rowId(row)}>
                    {imageOf(row) ? <img className="nest-thumb" src={imageOf(row)} alt="" style={{ width: 52, height: 52 }} /> : (
                      <div className="nest-thumb" style={{ width: 48, height: 48, backgroundColor: 'var(--nest-green-light)', color: 'var(--nest-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, flexShrink: 0 }}>
                        {(singular || 'I').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: 14, color: 'var(--nest-heading)', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {String(row[keys[0]] ?? `${singular} #${rowId(row)}`)}
                      </strong>
                      {keys.slice(1, 3).map((k) => (
                        <div key={k} style={{ fontSize: 12, color: 'var(--nest-muted)', marginBottom: 2, display: 'flex', gap: 6 }}>
                          <span style={{ fontWeight: 600 }}>{prettyLabel(k)}:</span>
                          <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{formatCellValue(k, row[k])}</span>
                        </div>
                      ))}
                      {keys.slice(3, 4).map((k) => (
                        <div key={k} style={{ fontSize: 12, color: 'var(--nest-muted)', display: 'flex', gap: 6 }}>
                          <span style={{ fontWeight: 600 }}>{prettyLabel(k)}:</span>
                          <span>{formatCellValue(k, row[k])}</span>
                        </div>
                      ))}
                      <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <div>
                          {row.status != null ? <StatusBadge value={row.status} /> :
                            row.PRDISactive != null ? <StatusBadge value={row.PRDISactive} /> :
                            row.active != null ? <StatusBadge value={row.active} /> : null}
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--nest-muted)' }}>ID: {rowId(row)}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                        <Link
                          className="nest-btn nest-btn-edit"
                          to={`/r/${slug}/${rowId(row)}`}
                          style={{ flex: 1 }}
                        >
                          <i className="fas fa-pen" /> Edit
                        </Link>
                        <button
                          type="button"
                          className="nest-btn nest-btn-del"
                          onClick={() => setPending(row)}
                          style={{ flex: 1 }}
                        >
                          <i className="fas fa-trash" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="nest-foot">
                <span>
                  <i className="fas fa-clipboard-list" style={{ marginRight: 6, opacity: 0.7 }} />
                  Showing <strong style={{ color: 'var(--nest-heading)' }}>{start}-{end}</strong> of <strong style={{ color: 'var(--nest-heading)' }}>{count}</strong> records
                </span>
                {totalPages > 1 ? (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button
                      className="nest-btn nest-btn-ghost nest-btn-sm"
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage(1)}
                      style={{ width: 'auto', padding: '6px 10px', fontSize: 12 }}
                      title="First"
                    >
                      <i className="fas fa-angle-double-left" />
                    </button>
                    <button
                      className="nest-btn nest-btn-ghost"
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    >
                      <i className="fas fa-angle-left" style={{ marginRight: 4 }} /> Prev
                    </button>
                    <span style={{ padding: '0 10px', fontWeight: 700, color: 'var(--nest-heading)' }}>
                      Page {page} / {totalPages}
                    </span>
                    <button
                      className="nest-btn nest-btn-ghost"
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      Next <i className="fas fa-angle-right" style={{ marginLeft: 4 }} />
                    </button>
                    <button
                      className="nest-btn nest-btn-ghost nest-btn-sm"
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage(totalPages)}
                      style={{ width: 'auto', padding: '6px 10px', fontSize: 12 }}
                      title="Last"
                    >
                      <i className="fas fa-angle-double-right" />
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <ConfirmModal
        open={!!pending}
        title={`Delete this ${singular.toLowerCase()}?`}
        message={`Are you sure you want to delete "${String(pending?.[keys[0]] || singular + ' #' + (pending ? rowId(pending) : '')).slice(0, 60)}"? This action cannot be undone.`}
        onCancel={() => setPending(null)}
        onConfirm={remove}
      />
    </Shell>
  )
}
