import { useEffect, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { storeApi } from '../api'
import { useStore } from '../context/StoreContext'

function statusClass(status) {
  const s = String(status || '').toLowerCase()
  if (s.includes('pending') || s.includes('underway')) return 'is-pending'
  if (s.includes('refund')) return 'is-refund'
  return ''
}

export default function Account({ tab }) {
  const { user, setUser, notify, logout } = useStore()
  const { id } = useParams()
  const [orders, setOrders] = useState([])
  const [order, setOrder] = useState(null)
  const [form, setForm] = useState({})
  useEffect(() => {
    if (tab === 'orders') storeApi.orders().then((d) => setOrders(d.results || [])).catch(console.error)
    if (tab === 'order' && id) storeApi.order(id).then(setOrder).catch(console.error)
    if (tab === 'details' && user) setForm({
      first_name: user.first_name, last_name: user.last_name,
      display_name: user.profile?.display_name, bio: user.profile?.bio,
      mobile_number: user.profile?.mobile_number, city: user.profile?.city,
      address: user.profile?.address, post_code: user.profile?.post_code,
      country: user.profile?.country, state: user.profile?.state,
    })
  }, [tab, id, user])
  const save = async (e) => {
    e.preventDefault()
    const data = await storeApi.updateMe(JSON.stringify(form))
    setUser(data.user)
    notify(data.detail, 'success')
  }
  if (!user) return <main className="container mt-50"><Link className="btn" to="/login">Please login</Link></main>
  const labels = { first_name: 'First name', last_name: 'Last name', display_name: 'Display name', bio: 'Bio', mobile_number: 'Phone', city: 'City', address: 'Address', post_code: 'Postcode', country: 'Country', state: 'State' }
  return (
    <main className="main">
      <div className="page-header breadcrumb-wrap">
        <div className="container"><div className="breadcrumb"><Link to="/">Home</Link><span /> My Account</div></div>
      </div>
      <div className="container mb-80 mt-50">
        <div className="row">
          <div className="col-lg-3">
            <div className="dashboard-menu">
              <ul className="nav flex-column">
                <li className="nav-item"><NavLink className="nav-link" to="/account" end><i className="fi-rs-shopping-bag mr-10" />Orders</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/account/downloads">Downloads</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/account/password">Change Password</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/account/details">Account details</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/account/tracking">Order tracking</NavLink></li>
                <li className="nav-item"><button className="nav-link" type="button" onClick={logout}>Logout</button></li>
              </ul>
            </div>
          </div>
          <div className="col-lg-9">
            <div className="card">
              <div className="card-header"><h5 className="mb-0">{tab === 'order' ? `Order #${id}` : tab === 'details' ? 'Account details' : tab === 'password' ? 'Change password' : tab === 'tracking' ? 'Order tracking' : tab === 'downloads' ? 'Downloads' : 'Your Orders'}</h5></div>
              <div className="card-body">
                {tab === 'orders' && (
                  orders.length ? (
                    <div className="table-responsive">
                      <table className="table">
                        <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th><th /></tr></thead>
                        <tbody>
                          {orders.map((o) => (
                            <tr key={o.id}>
                              <td>#{o.id}</td>
                              <td>{o.order_date}</td>
                              <td><span className={`status-badge ${statusClass(o.status)}`}>{o.status}</span></td>
                              <td>${o.amount}</td>
                              <td><Link className="btn-small" to={`/account/order/${o.id}`}>View</Link></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-muted">No orders yet.</p>
                )}
                {tab === 'order' && order && (
                  <div className="invoice-print">
                    <h3>Invoice / Order #{order.id}</h3>
                    <p>Status: <span className={`status-badge ${statusClass(order.status)}`}>{order.status}</span> · Date {order.order_date}</p>
                    <table className="table">
                      <thead><tr><th>Product</th><th>Qty</th><th>Total</th></tr></thead>
                      <tbody>
                        {order.items?.map((i) => <tr key={i.id}><td>{i.product_name}</td><td>{i.quantity}</td><td>${i.line_total}</td></tr>)}
                      </tbody>
                    </table>
                    <p>Subtotal ${order.sub_total} · Shipping ${order.shipping} · Total ${order.amount}</p>
                    <button className="btn mr-10" type="button" onClick={() => window.print()}>Print invoice</button>
                    {order.status !== 'Refunded' ? <button className="btn" type="button" onClick={async () => { const d = await storeApi.cancelOrder(order.id); setOrder(d.order); notify(d.detail, 'success') }}>Cancel order</button> : null}
                  </div>
                )}
                {tab === 'details' && (
                  <form onSubmit={save}>
                    {Object.keys(form).map((k) => (
                      <div className="form-group mb-15" key={k}>
                        <label className="form-label">{labels[k] || k}</label>
                        <input className="form-control" placeholder={labels[k] || k} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                      </div>
                    ))}
                    <button className="btn" type="submit">Save changes</button>
                  </form>
                )}
                {tab === 'password' && <PasswordForm notify={notify} />}
                {tab === 'tracking' && <Tracking />}
                {tab === 'downloads' && <Downloads />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function PasswordForm({ notify }) {
  const [f, setF] = useState({ old_password: '', new_password1: '', new_password2: '' })
  return (
    <form onSubmit={async (e) => { e.preventDefault(); const d = await storeApi.password(f); notify(d.detail, 'success') }}>
      <div className="form-group mb-15"><label className="form-label">Current password</label><input className="form-control" type="password" placeholder="Current password" onChange={(e) => setF({ ...f, old_password: e.target.value })} /></div>
      <div className="form-group mb-15"><label className="form-label">New password</label><input className="form-control" type="password" placeholder="New password" onChange={(e) => setF({ ...f, new_password1: e.target.value })} /></div>
      <div className="form-group mb-15"><label className="form-label">Confirm password</label><input className="form-control" type="password" placeholder="Confirm" onChange={(e) => setF({ ...f, new_password2: e.target.value })} /></div>
      <button className="btn" type="submit">Change password</button>
    </form>
  )
}
function Tracking() {
  const [id, setId] = useState('')
  const [order, setOrder] = useState(null)
  return (
    <div>
      <label className="form-label">Order ID</label>
      <input className="form-control mb-10" value={id} onChange={(e) => setId(e.target.value)} placeholder="Order ID" />
      <button className="btn" type="button" onClick={async () => setOrder(await storeApi.tracking(id))}>Track Your Order</button>
      {order ? <p className="mt-15">Status: <span className={`status-badge ${statusClass(order.status)}`}>{order.status}</span> Amount ${order.amount}</p> : null}
    </div>
  )
}
function Downloads() {
  const [files, setFiles] = useState({})
  useEffect(() => { storeApi.downloads().then((d) => setFiles(d.files || {})).catch(console.error) }, [])
  const list = Object.values(files)
  if (!list.length) return <p className="text-muted">No downloads yet.</p>
  return <ul>{list.map((f) => <li key={f.order_id}><a href={f.url}>{f.filename}</a></li>)}</ul>
}
