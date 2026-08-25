import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { storeApi } from '../api'

const FIELDS = [
  ['first_name', 'First name'],
  ['last_name', 'Last name'],
  ['email_address', 'Email address'],
  ['phone', 'Phone'],
  ['street', 'Address'],
  ['city', 'City'],
  ['state', 'State / Province'],
  ['ZIP', 'Postcode / ZIP'],
  ['country', 'Country'],
]

export default function Checkout() {
  const { cart, user, notify } = useStore()
  const navigate = useNavigate()
  const payments = cart?.payments || {}
  const [form, setForm] = useState({
    first_name: user?.first_name || '', last_name: user?.last_name || '',
    email_address: user?.email || '', phone: user?.profile?.mobile_number || '',
    street: user?.profile?.address || '', city: user?.profile?.city || '',
    ZIP: user?.profile?.post_code || '', country: user?.profile?.country || 'US',
    state: user?.profile?.state || '',
  })
  const set = (k, v) => setForm({ ...form, [k]: v })
  if (!user) {
    return (
      <main className="container mt-50 text-center">
        <h3>Please login to checkout</h3>
        <Link className="btn mt-15" to="/login">Login</Link>
      </main>
    )
  }
  const pay = async (method) => {
    try {
      await storeApi.billing({ ...form, payment_method: method })
      if (method === 'cash') { await storeApi.cash(); notify('Order placed', 'success'); navigate('/order/success') }
      else if (method === 'balance') { await storeApi.balance(); notify('Paid by wallet', 'success'); navigate('/order/success') }
      else if (method === 'stripe') {
        const s = await storeApi.stripe({ success_base: window.location.origin + '/' })
        window.location.href = s.url
      } else if (method === 'razorpay') { await storeApi.razorpay(); notify('Razorpay payment recorded', 'success'); navigate('/order/success') }
      else if (method === 'paypal') { await storeApi.paypal(); notify('PayPal payment recorded', 'success'); navigate('/order/success') }
      else if (method === 'paymob') { await storeApi.paymob(); notify('Paymob payment recorded', 'success'); navigate('/order/success') }
      else if (method === 'fatoorah') { await storeApi.fatoorah(); notify('MyFatoorah payment recorded', 'success'); navigate('/order/success') }
    } catch (e) {
      notify(e.message, 'danger')
    }
  }
  const items = cart?.cart?.items || []
  return (
    <main className="main">
      <div className="page-header breadcrumb-wrap">
        <div className="container"><div className="breadcrumb"><Link to="/">Home</Link><span /> Checkout</div></div>
      </div>
      <div className="container mb-80 mt-50">
        <h1 className="heading-2 mb-30">Checkout</h1>
        <div className="row">
          <div className="col-lg-7">
            <div className="checkout-card mb-30">
              <h4 className="mb-20">Billing Details</h4>
              <div className="row">
                {FIELDS.map(([k, label]) => (
                  <div className="col-md-6 mb-15" key={k}>
                    <label className="form-label">{label}</label>
                    <input className="form-control" placeholder={label} value={form[k]} onChange={(e) => set(k, e.target.value)} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="checkout-card">
              <h4 className="mb-20">Your Order</h4>
              {items.map((i) => (
                <div key={i.id} className="d-flex justify-content-between mb-10">
                  <span>{i.product_name} × {i.quantity}</span>
                  <span>${i.line_total}</span>
                </div>
              ))}
              <hr />
              <p className="d-flex justify-content-between">Shipping <span>${cart?.shipping || 0}</span></p>
              <p className="d-flex justify-content-between">Wallet <span>${cart?.balance || 0}</span></p>
              <h4 className="d-flex justify-content-between mb-20">Total <span className="text-brand">${cart?.cart?.amount}</span></h4>
              <button className="btn d-block mb-10 w-100" type="button" onClick={() => pay('cash')}>Cash on delivery</button>
              <button className="btn d-block mb-10 w-100" type="button" onClick={() => pay('balance')}>Pay with wallet</button>
              {payments.stripe ? <button className="btn d-block mb-10 w-100" type="button" onClick={() => pay('stripe')}>Pay with Stripe</button> : null}
              {payments.razorpay ? <button className="btn d-block mb-10 w-100" type="button" onClick={() => pay('razorpay')}>Pay with Razorpay</button> : null}
              {payments.paypal ? <button className="btn d-block mb-10 w-100" type="button" onClick={() => pay('paypal')}>Pay with PayPal</button> : null}
              {payments.paymob ? <button className="btn d-block mb-10 w-100" type="button" onClick={() => pay('paymob')}>Pay with Paymob</button> : null}
              {payments.fatoorah ? <button className="btn d-block w-100" type="button" onClick={() => pay('fatoorah')}>Pay with MyFatoorah</button> : null}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
