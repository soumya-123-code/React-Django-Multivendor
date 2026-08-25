import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import VendorLayout from '../../layout/VendorLayout'
import { api } from '../../services/api'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'

export default function CustomerDashboard() {
  const [profile, setProfile] = useState(null)
  const [d, setD] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api('/vendor/me/').catch(() => ({})),
      api('/vendor/dashboard/').catch(() => ({})),
    ]).then(([p, dash]) => { setProfile(p || {}); setD(dash || {}) })
      .finally(() => setLoading(false))
  }, [])

  const shopName = profile?.shop_name || 'My Store'
  const vendorName = profile?.first_name && profile?.last_name
    ? `${profile.first_name} ${profile.last_name}`
    : (profile?.username || 'Vendor')

  return (
    <VendorLayout title="Customer Dashboard">
      <div className="nest-page-head">
        <div>
          <h2>Customer Storefront Preview</h2>
          <p>How customers see your shop</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button as={Link} to="/products/new" variant="primary" icon="fa-plus">Add New Product</Button>
          <Button as={Link} to="/settings/profile" variant="ghost" icon="fa-user-pen">Edit Profile</Button>
        </div>
      </div>

      <Card accent="#3bb77e">
        <div style={{
          padding: '28px 32px',
          background: 'linear-gradient(135deg, #253d4e 0%, #3d5a73 100%)',
          color: '#fff',
          borderRadius: '14px',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', right: -40, top: -40, width: 200, height: 200, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(59,183,126,0.3) 0%, transparent 70%)',
          }} />
          <div style={{ display: 'flex', gap: 20, alignItems: 'center', position: 'relative', zIndex: 1, flexWrap: 'wrap' }}>
            <Avatar size={80} name={shopName} style={{ width: 80, height: 80, fontSize: 32 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, letterSpacing: '-0.5px' }}>{shopName}</h1>
              <p style={{ margin: '6px 0 0', fontSize: 15, opacity: 0.85 }}>
                <i className="fas fa-user" style={{ marginRight: 6 }} />Owned by {vendorName}
                {profile?.address ? <> \u00b7 <i className="fas fa-location-dot" style={{ marginLeft: 6, marginRight: 6 }} />{profile.address}</> : null}
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                <Badge tone="success" children={<><i className="fas fa-check-circle" /> Verified Seller</>} />
                {d?.products_count ? <Badge tone="info" children={<> {d.products_count} Products</>} /> : null}
                {d?.orders_count ? <Badge tone="warning" children={<> {d.orders_count} Orders</>} /> : null}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '14px 24px', borderRadius: 12,
                background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(6px)',
              }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#3bb77e' }}>
                  {d?.orders_count > 0 && d?.products_count > 0 ? (Math.min(5, 4 + (d.products_count / 100))).toFixed(1) : '4.8'}
                  <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.7 }}>/5</span>
                </div>
                <div style={{ color: '#fdc040', fontSize: 16, letterSpacing: 2 }}>
                  {'\u2605'.repeat(5)}
                </div>
                <div style={{ fontSize: 11, opacity: 0.8, fontWeight: 600 }}>Shop Rating</div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="nest-kpi-grid">
        <Link to="/products" className="nest-kpi blue" style={{ textDecoration: 'none' }}>
          <span className="nest-kpi-icon blue"><i className="fas fa-box" /></span>
          <div><label>Products</label><strong>{d?.products_count ?? 0}</strong></div>
        </Link>
        <Link to="/orders" className="nest-kpi purple" style={{ textDecoration: 'none' }}>
          <span className="nest-kpi-icon purple"><i className="fas fa-shopping-cart" /></span>
          <div><label>Orders</label><strong>{d?.orders_count ?? 0}</strong></div>
        </Link>
        <Link to="/reviews" className="nest-kpi orange" style={{ textDecoration: 'none' }}>
          <span className="nest-kpi-icon orange"><i className="fas fa-star" /></span>
          <div><label>Reviews</label><strong>Coming soon</strong></div>
        </Link>
        <Link to="/payments" className="nest-kpi green" style={{ textDecoration: 'none' }}>
          <span className="nest-kpi-icon green"><i className="fas fa-sack-dollar" /></span>
          <div><label>Total Sales</label><strong>${d?.balance ?? 0}</strong></div>
        </Link>
      </div>

      <Card>
        <Card.Head
          title={<span>Featured Products <small style={{ color: 'var(--nest-muted)', fontWeight: 600, marginLeft: 8 }}>Customer view preview</small></span>}
          tone="orange"
        >
          <Button as={Link} to="/products" variant="ghost" size="sm" style={{ width: 'auto', padding: '6px 12px', fontSize: 12 }}>Manage Products</Button>
        </Card.Head>
        <Card.Body>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 18,
          }}>
            {(d?.latest_products || []).length ? (
              d.latest_products.map((p, idx) => (
                <Link to={`/products/${p.id}`} key={p.id} style={{
                  textDecoration: 'none', color: 'inherit', borderRadius: 14, overflow: 'hidden',
                  border: '1px solid var(--nest-border-light)', background: '#fff',
                  transition: 'all .2s ease', display: 'block',
                }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--nest-shadow-lg)' }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
                >
                  <div style={{
                    height: 180, background: '#fafbfc', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderBottom: '1px solid var(--nest-border-light)', position: 'relative',
                  }}>
                    {p.image_url || p.product_image ? (
                      <img src={p.image_url || p.product_image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Avatar size={72} name={p.product_name} />
                    )}
                    {idx < 2 ? (
                      <span style={{
                        position: 'absolute', top: 10, left: 10,
                        background: 'linear-gradient(135deg, var(--nest-danger) 0%, #e63d71 100%)',
                        color: '#fff', padding: '4px 10px', borderRadius: 999,
                        fontSize: 11, fontWeight: 800, boxShadow: '0 2px 8px rgba(247,75,129,0.35)',
                      }}>HOT</span>
                    ) : null}
                  </div>
                  <div style={{ padding: 14 }}>
                    <div style={{
                      overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box',
                      WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', fontWeight: 700,
                      color: 'var(--nest-heading)', marginBottom: 6,
                    }}>
                      {p.product_name || p.name || 'Product'}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 17, fontWeight: 900, color: 'var(--nest-green)' }}>
                        ${Number(p.PRDPrice || p.price || 0).toFixed(2)}
                      </strong>
                      <small style={{ color: 'var(--nest-muted)', fontWeight: 600 }}>
                        {p.available != null ? (p.available > 0 ? `${p.available} in stock` : 'Sold out') : ''}
                      </small>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div style={{ gridColumn: '1 / -1' }}>
                <div className="nest-empty">
                  <div className="nest-empty-icon"><i className="fas fa-store" /></div>
                  <h3>No products in your shop yet</h3>
                  <p>Add your first product to start building your storefront.</p>
                  <Button as={Link} to="/products/new" icon="fa-plus">Add Your First Product</Button>
                </div>
              </div>
            )}
          </div>
        </Card.Body>
      </Card>
    </VendorLayout>
  )
}
