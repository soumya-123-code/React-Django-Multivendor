import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { storeApi } from '../api'
import { useState } from 'react'

export default function Cart() {
  const { cart, refreshCart, notify } = useStore()
  const [code, setCode] = useState('')
  const items = cart?.cart?.items || []
  const apply = async (e) => {
    e.preventDefault()
    const res = await storeApi.coupon(code)
    notify(res.detail, res.ok ? 'success' : 'warning')
    refreshCart()
  }
  const remove = async (id) => {
    await storeApi.removeItem(id)
    refreshCart()
  }
  const changeQty = async (id, quantity) => {
    const qty = Math.max(1, Number(quantity) || 1)
    await storeApi.updateCart({ item_id: id, quantity: qty })
    refreshCart()
  }
  if (!items.length) {
    return (
      <main className="main">
        <div className="page-header breadcrumb-wrap">
          <div className="container"><div className="breadcrumb"><Link to="/">Home</Link><span /> Cart</div></div>
        </div>
        <div className="container mt-50 nest-empty">
          <h2 className="mb-10">Your cart is empty</h2>
          <p>Looks like you have not added anything yet.</p>
          <Link className="btn" to="/shop">Continue shopping</Link>
        </div>
      </main>
    )
  }
  return (
    <main className="main">
      <div className="page-header breadcrumb-wrap">
        <div className="container"><div className="breadcrumb"><Link to="/">Home</Link><span /> Cart</div></div>
      </div>
      <div className="container mb-80 mt-50">
        <div className="row">
          <div className="col-lg-8">
            <h1 className="heading-2 mb-10">Your Cart</h1>
            <div className="table-responsive shopping-summery">
              <table className="table table-wishlist">
                <thead>
                  <tr className="main-heading">
                    <th>Product</th>
                    <th>Unit Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.id}>
                      <td className="product-cart-title">
                        <div className="d-flex align-items-center" style={{ gap: 12 }}>
                          {i.image_url ? <img src={i.image_url} alt="" width="70" height="70" style={{ borderRadius: 8, objectFit: 'cover' }} /> : null}
                          <div>
                            <h6 className="mb-0">{i.product_name}</h6>
                            {i.size ? <span className="font-sm text-muted">{i.size}</span> : null}
                          </div>
                        </div>
                      </td>
                      <td>${i.price}</td>
                      <td>
                        <div className="nest-qty">
                          <button type="button" onClick={() => changeQty(i.id, i.quantity - 1)}>-</button>
                          <input value={i.quantity} readOnly />
                          <button type="button" onClick={() => changeQty(i.id, i.quantity + 1)}>+</button>
                        </div>
                      </td>
                      <td><strong>${i.line_total}</strong></td>
                      <td><button className="btn btn-sm" type="button" onClick={() => remove(i.id)}>Remove</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="row mt-30">
              <div className="col-lg-6">
                <form onSubmit={apply} className="d-flex" style={{ gap: 8 }}>
                  <input className="form-control" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" />
                  <button className="btn" type="submit">Apply Coupon</button>
                </form>
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="cart-totals">
              <h4 className="mb-20">Cart Totals</h4>
              <table className="table">
                <tbody>
                  <tr><td>Subtotal</td><td className="text-end">${cart?.cart?.sub_total}</td></tr>
                  <tr><td>Discount</td><td className="text-end">${cart?.cart?.discount}</td></tr>
                  <tr><td>Shipping</td><td className="text-end">${cart?.shipping || cart?.cart?.shipping || 0}</td></tr>
                  <tr><td><strong>Total</strong></td><td className="text-end"><strong className="text-brand">${cart?.cart?.amount}</strong></td></tr>
                </tbody>
              </table>
              <Link className="btn w-100" to="/checkout">Proceed To Checkout</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
