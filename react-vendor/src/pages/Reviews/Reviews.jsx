import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import VendorLayout from '../../layout/VendorLayout'
import { api } from '../../services/api'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import DataTable from '../../components/table/DataTable'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'

function Stars({ rating }) {
  const r = Math.max(0, Math.min(5, Number(rating || 0)))
  return (
    <span style={{ color: 'var(--nest-gold)', letterSpacing: 2, fontSize: 14 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <i key={i} className={`fa${i < Math.round(r) ? 's' : 'r'} fa-star`} />
      ))}
      <span style={{ marginLeft: 8, color: 'var(--nest-text)', fontWeight: 700, fontSize: 13 }}>{r.toFixed(1)}/5</span>
    </span>
  )
}

export default function Reviews() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api('/vendor/reviews/')
      .then((res) => setItems(Array.isArray(res) ? res : (res?.results || res?.reviews || [])))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const rows = items
  const avgRate = rows.length ? rows.reduce((s, r) => s + Number(r.rate || r.rating || 0), 0) / rows.length : 0
  const total5 = rows.filter((r) => Number(r.rate || r.rating || 0) >= 5).length
  const total4 = rows.filter((r) => { const n = Number(r.rate || r.rating || 0); return n >= 4 && n < 5 }).length

  const columns = [
    {
      key: 'product',
      label: 'Product',
      render: (v, row) => {
        const name = v || row.product_name || 'Product'
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar size={38} name={name} />
            <div>
              <strong style={{ display: 'block' }}>{name}</strong>
              {row.product_id ? <small style={{ color: 'var(--nest-muted)' }}>ID: {row.product_id}</small> : null}
            </div>
          </div>
        )
      },
    },
    {
      key: 'rate',
      label: 'Rating',
      render: (v, row) => <Stars rating={v || row.rating} />,
    },
    {
      key: 'comment',
      label: 'Comment',
      render: (v) => {
        const s = String(v || '')
        return <span style={{ fontSize: 13 }}>{s.length > 80 ? s.slice(0, 80) + '\u2026' : (s || '\u2014')}</span>
      },
    },
    {
      key: 'client',
      label: 'Customer',
      render: (v, row) => {
        const name = v || row.customer || row.user || 'Customer'
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar size={34} name={name} />
            <div>
              <strong style={{ display: 'block', fontSize: 13 }}>{name}</strong>
              {row.email ? <small style={{ color: 'var(--nest-muted)', fontSize: 11 }}>{row.email}</small> : null}
            </div>
          </div>
        )
      },
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (v, row) => {
        const d = v || row.date
        return d ? new Date(d).toLocaleDateString() : '\u2014'
      },
    },
  ]

  return (
    <VendorLayout title="Reviews">
      <div className="nest-page-head">
        <div>
          <h2>Product Reviews</h2>
          <p>See what customers are saying about your products</p>
        </div>
      </div>

      <div className="nest-kpi-grid">
        <div className="nest-kpi green">
          <span className="nest-kpi-icon green"><i className="fas fa-star" /></span>
          <div><label>Average Rating</label><strong>{avgRate.toFixed(1)} <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--nest-muted)' }}>/ 5</span></strong></div>
        </div>
        <div className="nest-kpi blue">
          <span className="nest-kpi-icon blue"><i className="fas fa-comments" /></span>
          <div><label>Total Reviews</label><strong>{rows.length}</strong></div>
        </div>
        <div className="nest-kpi orange">
          <span className="nest-kpi-icon orange"><i className="fas fa-star-half-alt" /></span>
          <div><label>5-Star Reviews</label><strong>{total5}</strong></div>
        </div>
        <div className="nest-kpi purple">
          <span className="nest-kpi-icon purple"><i className="fas fa-thumbs-up" /></span>
          <div><label>4-Star+</label><strong>{total4 + total5}</strong></div>
        </div>
      </div>

      <Card>
        <Card.Head title="All Reviews" tone="orange" />
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          titleKey="product"
          empty={
            <div className="nest-empty">
              <div className="nest-empty-icon"><i className="fas fa-star" /></div>
              <h3>No reviews yet</h3>
              <p>Customer reviews will appear here as they come in.</p>
              <Button as={Link} to="/products" variant="ghost" icon="fa-box">Browse Products</Button>
            </div>
          }
        />
      </Card>
    </VendorLayout>
  )
}
