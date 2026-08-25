import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import VendorLayout from '../../layout/VendorLayout'
import { api } from '../../services/api'
import { toast } from '../../components/ui/Toast'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Select from '../../components/ui/Select'
import Avatar from '../../components/ui/Avatar'

const STATUS_OPTIONS = [
  { label: 'Pending', value: 'PENDING' },
  { label: 'Underway', value: 'Underway' },
  { label: 'Complete', value: 'COMPLETE' },
  { label: 'Refunded', value: 'Refunded' },
]

export default function OrderDetails() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [newStatus, setNewStatus] = useState('')

  useEffect(() => {
    setLoading(true)
    api(`/vendor/orders/${id}/`)
      .then((o) => { setOrder(o); setNewStatus(o.status || '') })
      .finally(() => setLoading(false))
  }, [id])

  const updateStatus = async () => {
    try {
      const d = await api(`/vendor/orders/${id}/`, { method: 'PATCH', body: JSON.stringify({ status: newStatus }) })
      setOrder(d)
      toast('Order status updated', 'success')
    } catch (e) {
      toast(e.message || 'Failed to update', 'error')
    }
  }

  if (loading && !order) return <VendorLayout><p>Loading...</p></VendorLayout>
  if (!order) return <VendorLayout><p>Order not found.</p></VendorLayout>

  const items = order.items || []
  const subtotal = items.reduce((s, i) => s + (Number(i.price) * Number(i.quantity || 1)), 0)

  return (
    <VendorLayout title="Order Details">
      <div className="nest-page-head">
        <div>
          <h2>Order #{String(order.id).padStart(4, '0')}</h2>
          <p>Details for Order ID: #{order.id}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button as={Link} to="/orders" variant="ghost" icon="fa-arrow-left">Back to Orders</Button>
        </div>
      </div>

      <div className="nest-dash-grid" style={{ gridTemplateColumns: '1fr' }}>
        <Card>
          <Card.Head title="Order Status" tone="blue">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Badge value={order.status} />
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  options={STATUS_OPTIONS}
                  wrapperClassName=""
                  style={{ marginBottom: 0, minWidth: 160 }}
                />
                <Button variant="primary" onClick={updateStatus} icon="fa-check">Update</Button>
              </div>
            </div>
          </Card.Head>
          <Card.Body>
            <div className="nest-form-grid">
              <div>
                <h4 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, color: 'var(--nest-heading)' }}>Customer</h4>
                <div className="nest-name" style={{ marginBottom: 12 }}>
                  <Avatar size={48} name={order.client || order.email_client || 'C'} />
                  <div>
                    <strong style={{ fontSize: 15 }}>{order.client || 'Customer'}</strong>
                    {order.email_client ? <small style={{ display: 'block', color: 'var(--nest-muted)' }}>{order.email_client}</small> : null}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, color: 'var(--nest-heading)' }}>Order Amount</h4>
                <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--nest-green)', letterSpacing: '-0.5px' }}>${Number(order.amount || 0).toFixed(2)}</div>
                {order.order_date ? <small style={{ color: 'var(--nest-muted)', fontWeight: 600 }}>Placed {new Date(order.order_date).toLocaleDateString()}</small> : null}
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      <Card>
        <Card.Head title="Order Items" subtitle={`${items.length} item${items.length !== 1 ? 's' : ''}`} tone="green" />
        <div className="nest-table-wrap">
          <table className="nest-table">
            <thead>
              <tr>
                <th>Product</th>
                <th style={{ width: 100 }}>Qty</th>
                <th style={{ width: 140, textAlign: 'right' }}>Price</th>
                <th style={{ width: 140, textAlign: 'right' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id || i.product_id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {i.image_url ? (
                        <img
                          src={i.image_url}
                          alt=""
                          style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--nest-border-light)', flexShrink: 0 }}
                          onError={(e) => { e.currentTarget.style.display = 'none' }}
                        />
                      ) : (
                        <Avatar size={44} name={i.product_name} />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.product_name || 'Product'}</strong>
                        {i.size ? <small style={{ color: 'var(--nest-muted)' }}>Size: {i.size}</small> : null}
                      </div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 700 }}>\u00d7 {i.quantity || 1}</td>
                  <td style={{ textAlign: 'right' }}>${Number(i.price || 0).toFixed(2)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 800 }}>${(Number(i.price || 0) * Number(i.quantity || 1)).toFixed(2)}</td>
                </tr>
              ))}
              {!items.length ? (
                <tr><td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--nest-muted)' }}>No items in this order.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {items.length ? (
          <div className="nest-foot">
            <div />
            <div style={{ textAlign: 'right', minWidth: 280 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 }}>
                <span style={{ color: 'var(--nest-muted)' }}>Subtotal</span>
                <span style={{ fontWeight: 700 }}>${subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14 }}>
                <span style={{ fontWeight: 800, color: 'var(--nest-heading)' }}>Total</span>
                <span style={{ fontWeight: 900, color: 'var(--nest-green)', fontSize: 18 }}>${Number(order.amount || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>
        ) : null}
      </Card>
    </VendorLayout>
  )
}
