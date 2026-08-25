import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import VendorLayout from '../../layout/VendorLayout'
import { api } from '../../services/api'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Avatar from '../../components/ui/Avatar'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function MonthBars({ values, label }) {
  const list = Array.isArray(values) && values.length ? values.map(Number) : []
  const max = Math.max(1, ...list, 1)
  return (
    <div className="nest-bars">
      {list.map((v, i) => (
        <div className="nest-bar-col" key={i} title={`${MONTHS[i]}: ${v} ${label || ''}`}>
          <div className="nest-bar" style={{ height: `${Math.max(4, (Number(v) / max) * 100)}px`}} />
          <span>{MONTHS[i]}</span>
        </div>
      ))}
    </div>
  )
}

function Skeleton() {
  return (
    <VendorLayout title="Dashboard">
      <div className="nest-page-head">
        <div>
          <h2>Dashboard</h2>
          <p>Loading your business data...</p>
        </div>
      </div>
      <div className="nest-kpi-grid">
        {[1, 2, 3, 4, 5].map((i) => (
          <div className="nest-kpi" key={i}>
            <div className="nest-skel-sq" />
            <div style={{ flex: 1 }}>
              <div className="nest-skel-line short" style={{ marginBottom: 8 }} />
              <div className="nest-skel-bar" style={{ width: '70%' }} />
            </div>
          </div>
        ))}
      </div>
    </VendorLayout>
  )
}

export default function Dashboard() {
  const [d, setD] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api('/vendor/dashboard/').then(setD).catch((e) => setError(e.message)) }, [])

  if (!d && !error) return <Skeleton />

  const kpis = [
    { label: 'Revenue', value: `$${d?.balance ?? 0}`, to: '/payments', tone: 'green', icon: 'fa-sack-dollar', hint: 'Shipping fees not included' },
    { label: 'Underway Orders', value: d?.underway_count ?? 0, to: '/orders', tone: 'orange', icon: 'fa-truck', hint: 'In progress' },
    { label: 'Products', value: d?.products_count ?? 0, to: '/products', tone: 'blue', icon: 'fa-box', hint: 'In your catalog' },
    { label: 'Orders', value: d?.orders_count ?? 0, to: '/orders', tone: 'purple', icon: 'fa-shopping-cart', hint: 'Excluding pending' },
    { label: 'Requested Payout', value: `$${d?.requested ?? 0}`, to: '/payments', tone: 'red', icon: 'fa-wallet', hint: 'Payout requests' },
  ]

  const productBars = d?.product_count_list || []
  const orderBars = d?.order_count_list || []

  return (
    <VendorLayout title="Dashboard">
      <div className="nest-page-head">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Whole data about your business here</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button as={Link} to="/products/new" variant="primary" icon="fa-plus">Add Product</Button>
          <Button as={Link} to="/orders" variant="ghost" icon="fa-eye">View Orders</Button>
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
            {kpis.map((k, i) => (
            <Link to={k.to} className={`nest-kpi ${k.tone}`} key={k.label}>
              <span className={`nest-kpi-icon ${k.tone}`}><i className={`fas ${k.icon}`} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <label>{k.label}</label>
                <strong>{k.value}</strong>
                {k.hint ? <small style={{ color: 'var(--nest-muted)', fontSize: 11, marginTop: 2, display: 'block' }}>{k.hint}</small> : null}
              </div>
            </Link>
          ))}
          </div>

          <div className="nest-dash-grid">
            <Card>
              <Card.Head title="Sales Statistics" subtitle="Monthly sales performance" tone="green">
                <div style={{ display: 'flex', gap: 6 }}>
                  <Button size="sm" variant="ghost" style={{ width: 'auto', padding: '6px 12px', fontSize: 12, fontWeight: 700, background: 'var(--nest-green-light)', color: 'var(--nest-green)' }}>Sales</Button>
                </div>
              </Card.Head>
              <Card.Body>
                <MonthBars values={orderBars} label="orders" />
              </Card.Body>
            </Card>

            <Card>
              <Card.Head title="New Products" tone="orange">
                <Button as={Link} to="/products/new" size="sm" variant="primary" style={{ width: 'auto', padding: '6px 12px', fontSize: 12 }} icon="fa-plus">Add</Button>
              </Card.Head>
              <Card.Body style={{ padding: '14px 22px' }}>
                {(d.latest_products || []).length ? (
                  d.latest_products.map((p) => (
                    <Link to={`/products/${p.id}`} className="nest-product-row" key={p.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {p.image_url || p.product_image ? <img src={p.image_url || p.product_image} alt="" /> : <Avatar src={p.image_url || p.product_image} name={p.product_name} size={50} />}
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <strong style={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' }}>{p.product_name || p.name || 'Product'}</strong>
                        <small>
                          {p.PRDPrice != null || p.price != null ? `$${p.PRDPrice || p.price}` : ''}
                          {p.available != null ? ` · ${p.available} in stock` : ''}
                        </small>
                      </div>
                      {p.PRDPrice != null || p.price != null ? <span>${p.PRDPrice || p.price}</span> : null}
                    </Link>
                  ))
                ) : (
                  <div className="nest-empty">
                    <div className="nest-empty-icon"><i className="fas fa-box-open" /></div>
                    <h3>No products yet</h3>
                    <p>Add your first product to start selling.</p>
                    <Button as={Link} to="/products/new" icon="fa-plus">Add Product</Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </div>

          <Card>
            <Card.Head title="Recent Orders" subtitle="Latest customer orders" tone="blue">
              <Button as={Link} to="/orders" size="sm" variant="ghost" style={{ width: 'auto', padding: '6px 12px', fontSize: 12 }}>View All <i className="fas fa-arrow-right" style={{ fontSize: 10 }} /></Button>
            </Card.Head>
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
                                {(o.email_client || o.client || 'C').slice(0, 1).toUpperCase()}
                              </span>
                              <div style={{ minWidth: 0 }}>
                                <strong style={{ display: 'block' }}>{o.email_client || o.client || '\u2014'}</strong>
                              </div>
                            </div>
                          </td>
                          <td style={{ fontWeight: 800, color: 'var(--nest-heading)', fontSize: 15 }}>${Number(o.amount || 0).toFixed(2)}</td>
                          <td><Badge value={o.status} /></td>
                          <td className="nest-actions">
                            <Link className="nest-btn nest-btn-edit nest-btn-sm" to={`/orders/${o.id}`} title="View">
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
                          <Badge value={o.status} />
                        </div>
                        <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--nest-muted)' }}>{o.email_client || o.client || '\u2014'}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ color: 'var(--nest-green)', fontSize: 15 }}>${Number(o.amount || 0).toFixed(2)}</strong>
                        </div>
                        <Link className="nest-btn nest-btn-primary nest-btn-sm" to={`/orders/${o.id}`} style={{ marginTop: 10, width: '100%' }}>
                          <i className="fas fa-eye" /> View Order
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <Card.Body>
                <div className="nest-empty">
                  <div className="nest-empty-icon"><i className="fas fa-clipboard-list" /></div>
                  <h3>No orders yet</h3>
                  <p>Customer orders will appear here.</p>
                </div>
              </Card.Body>
            )}
          </Card>
        </>
      ) : null}
    </VendorLayout>
  )
}
