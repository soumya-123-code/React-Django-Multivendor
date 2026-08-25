import { Link, useLocation } from 'react-router-dom'

export default function Success() {
  const cancelled = useLocation().pathname.includes('cancel')
  return (
    <main className="container mt-50 text-center mb-50">
      <h1>{cancelled ? 'Order cancelled' : 'Thank you. Your order has been received.'}</h1>
      <p>{cancelled ? 'You can continue shopping and try checkout again.' : 'We will process your order shortly.'}</p>
      <Link className="btn" to={cancelled ? '/shop' : '/account'}>{cancelled ? 'Back to shop' : 'View orders'}</Link>
    </main>
  )
}
