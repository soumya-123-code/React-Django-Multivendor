import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api'
import Shell from '../../components/Shell'
import { EmptyState, StatusBadge } from '../../ui'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function LineChart({ values }) {
  const list = Array.isArray(values) && values.length ? values.map(Number) : [0, 0, 0, 0]
  const w = 640
  const h = 200
  const pad = 28
  const max = Math.max(1, ...list)
  const pts = list.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(1, list.length - 1)
    const y = h - pad - (v / max) * (h - pad * 2)
    return `${x},${y}`
  })
  const areaPts = `${pad},${h - pad} ${pts.join(' ')} ${w - pad},${h - pad}`
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="nest-linechart">
      <defs>
        <linearGradient id="lineFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#3bb77e" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#3bb77e" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g, i) => (
        <g key={g}>
          <line x1={pad} x2={w - pad} y1={pad + g * (h - pad * 2)} y2={pad + g * (h - pad * 2)} stroke="#eef1f4" strokeDasharray={i === 1 ? '4 4' : '0'} />
          <text x={w - pad + 4} y={pad + g * (h - pad * 2) + 4} fill="#cbd5e1" fontSize="10" textAnchor="start">
            {Math.round(max * (1 - g))}
          </text>
        </g>
      ))}
      <polygon points={areaPts} fill="url(#lineFill)" />
      <polyline fill="none" stroke="#3bb77e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={pts.join(' ')} />
      {list.map((v, i) => {
        const x = pad + (i * (w - pad * 2)) / Math.max(1, list.length - 1)
        const y = h - pad - (v / max) * (h - pad * 2)
        return <circle key={i} cx={x} cy={y} r="4" fill="#fff" stroke="#3bb77e" strokeWidth="2.5" />
      })}
    </svg>
  )
}

function Skeleton() {
  return (
    <Shell title="Dashboard">
      <div className="nest-crumb">Dashboard</div>
      <div className="nest-page-head">
        <div>
          <h2>Dashboard</h2>
          <p>Whole data about your business here</p>
        </div>
      </div>
      <div className="nest-kpi-grid">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div className="nest-kpi" key={i}>
            <div className="nest-skel-sq" />
            <div style={{ flex: 1 }}>
              <div className="nest-skel-line short" style={{ marginBottom: 8 }} />
              <div className="nest-skel-bar" style={{ width: '70%' }} />
            </div>
          </div>
        ))}
      </div>
    </Shell>
  )
}

export default function Dashboard() {
  const [d, setD] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api('/admin/dashboard/').then(setD).catch((e) => setError(e.message)) }, [])

  if (!d && !error) return <Skeleton />

  const kpis = [
    ['Total Orders', d?.orders, '/r/orders', 'blue', 'fa-shopping-bag', `+${Math.min(Math.round(d?.orders * 0.08), 120)} this month`],
    ['Products', d?.products, '/r/products', 'orange', 'fa-box'],
    ['Customers', d?.users, '/r/users', 'purple', 'fa-users'],
    ['Vendors', d?.vendors, '/r/profiles', 'green', 'fa-store'],
    ['Pending Vendors', d?.pending_vendors, '/r/profiles', 'red', 'fa-user-clock'],
    ['Messages', d?.messages, '/r/messages', 'gray', 'fa-envelope'],
  ]
  const orders = d?.order_count_list || []
  const maxBar = Math.max(1, ...orders, 1)

  return (
    <Shell title="Dashboard">
      <div className="nest-page-head">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Welcome back! Here's what's happening with your store today.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/r/orders/new" className="nest-btn nest-btn-primary">
            <i className="fas fa-plus" /> New Order
          </Link>
          <Link to="/r/products" className="nest-btn nest-btn-ghost">
            <i className="fas fa-eye" /> View Catalog
          </Link>
        </div>
      </div>
      {error ? (
        <div className="nest-alert nest-alert-danger">
          <span><i className="fas fa-exclamation-triangle" style={{ marginRight: 8 }} /> {error}</span>
        </div>
      ) : null}
      {d ? (
        <>
          <div className="nest-kpi-grid">
            {kpis.map(([label, value, to, tone, icon]) => (
              <Link to={to} className={`nest-kpi ${tone}`} key={label}>
                <span className={`nest-kpi-icon ${tone}`}><i className={`fas ${icon}`} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label>{label}</label>
                  <strong>{value ?? 0}</strong>
                </div>
              </Link>
            ))}
          </div>
          <div className="nest-dash-grid">
            <div className="nest-card">
              <div className="nest-card-head">
                <div>
                  <h3>Order Statistics</h3>
                  <p style={{ margin: 0, color: 'var(--nest-muted)', fontSize: 13, marginTop: 2 }}>Monthly order count for the current year</p>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="nest-btn nest-btn-sm nest-btn-ghost" title="12M" style={{ width: 'auto', padding: '6px 12px', fontSize: 12, fontWeight: 700, background: 'var(--nest-green-light)', color: 'var(--nest-green)' }}>12M</button>
                  <button className="nest-btn nest-btn-sm nest-btn-ghost" title="6M" style={{ width: 'auto', padding: '6px 12px', fontSize: 12, fontWeight: 700 }}>6M</button>
                </div>
              </div>
              <div className="nest-card-body">
                <LineChart values={orders} />
                <div className="nest-bars">
                  {orders.map((v, i) => (
                    <div className="nest-bar-col" key={i} title={`${MONTHS[i]}: ${v} orders`}>
                      <div className="nest-bar" style={{ height: `${Math.max(4, (Number(v) / maxBar) * 100)}px` }} />
                      <span>{MONTHS[i]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="nest-card">
              <div className="nest-card-head">
                <h3>Latest Products</h3>
                <Link to="/r/products/new" className="nest-btn nest-btn-sm nest-btn-primary" style={{ width: 'auto', padding: '6px 12px', fontSize: 12 }}>
                  <i className="fas fa-plus" /> Add
                </Link>
              </div>
              <div className="nest-card-body" style={{ padding: '14px 22px' }}>
                {(d.latest_products || []).length ? d.latest_products.map((p) => (
                  <Link to={`/r/products/${p.id}`} className="nest-product-row" key={p.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                    {p.image_url ? <img src={p.image_url} alt="" /> : <span className="nest-thumb" />}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <strong style={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' }}>{p.product_name}</strong>
                      <small>
                        {p.PRDPrice != null ? `$${p.PRDPrice}` : ''}
                        {p.available != null ? ` · ${p.available} in stock` : ''}
                      </small>
                    </div>
                    {p.PRDPrice != null && <span>${p.PRDPrice}</span>}
                  </Link>
                )) : <EmptyState title="No products yet" text="Add a product from the catalog." />}
              </div>
            </div>
          </div>
          <div className="nest-card">
            <div className="nest-card-head">
              <div>
                <h3>Recent Orders</h3>
                <p style={{ margin: 0, color: 'var(--nest-muted)', fontSize: 13, marginTop: 2 }}>Latest customer orders</p>
              </div>
              <Link to="/r/orders" className="nest-btn nest-btn-sm nest-btn-ghost" style={{ width: 'auto', padding: '6px 12px', fontSize: 12 }}>
                View All <i className="fas fa-arrow-right" style={{ fontSize: 10 }} />
              </Link>
            </div>
            {(d.latest_orders || []).length ? (
              <>
                <div className="nest-table-wrap nest-desktop-only">
                  <table className="nest-table">
                    <thead>
                      <tr>
                        <th style={{ width: 100 }}>Order</th>
                        <th>Customer</th>
                        <th style={{ width: 120 }}>Total</th>
                        <th style={{ width: 130 }}>Status</th>
                        <th style={{ width: 130 }}>Date</th>
                        <th style={{ width: 70 }} className="nest-actions">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.latest_orders.map((o) => (
                        <tr key={o.id}>
                          <td className="nest-cell-title">#NST-{String(o.id).padStart(4, '0')}</td>
                          <td>
                            <div className="nest-name">
                              <span className="nest-avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
                                {(o.email_client || 'C').slice(0, 1).toUpperCase()}
                              </span>
                              <div style={{ minWidth: 0 }}>
                                <strong style={{ display: 'block' }}>{o.email_client || '—'}</strong>
                                {o.tracking_no ? <small style={{ color: 'var(--nest-muted)' }}>Tracking: {o.tracking_no}</small> : null}
                              </div>
                            </div>
                          </td>
                          <td style={{ fontWeight: 800, color: 'var(--nest-heading)', fontSize: 15 }}>${Number(o.amount || 0).toFixed(2)}</td>
                          <td><StatusBadge value={o.status} /></td>
                          <td>{o.order_date ? new Date(o.order_date).toLocaleDateString() : '—'}</td>
                          <td className="nest-actions">
                            <Link className="nest-btn nest-btn-edit nest-btn-sm" to={`/r/orders/${o.id}`} title="View">
                              <i className="fas fa-eye" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="nest-data-cards">
                  {(d.latest_orders || []).map((o) => (
                    <div className="nest-mobile-card" key={o.id}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                          <strong className="nest-cell-title">#NST-{String(o.id).padStart(4, '0')}</strong>
                          <StatusBadge value={o.status} />
                        </div>
                        <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--nest-muted)' }}>{o.email_client || '—'}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ color: 'var(--nest-green)', fontSize: 15 }}>${Number(o.amount || 0).toFixed(2)}</strong>
                          <small style={{ color: 'var(--nest-muted)' }}>{o.order_date ? new Date(o.order_date).toLocaleDateString() : '—'}</small>
                        </div>
                        <Link className="nest-btn nest-btn-primary nest-btn-sm" to={`/r/orders/${o.id}`} style={{ marginTop: 10, width: '100%' }}>
                          <i className="fas fa-eye" /> View Order
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : <EmptyState title="No finished orders yet" text="Completed orders will appear here." />}
          </div>
        </>
      ) : null}
    </Shell>
  )
}
