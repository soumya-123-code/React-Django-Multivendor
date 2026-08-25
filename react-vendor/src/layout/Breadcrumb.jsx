import { NavLink, useLocation } from 'react-router-dom'

const CRUMB_MAP = {
  '/': 'Dashboard',
  '/orders': 'Orders',
  '/products': 'Products List',
  '/products/new': 'Add Product',
  '/payments': 'Payments',
  '/reviews': 'Reviews',
  '/settings/bank': 'Bank Information',
  '/settings/profile': 'Profile',
  '/customer-dashboard': 'Customer Dashboard',
}

export default function Breadcrumb({ title }) {
  const loc = useLocation()
  let crumbTitle = title
  if (!crumbTitle) {
    if (CRUMB_MAP[loc.pathname]) crumbTitle = CRUMB_MAP[loc.pathname]
    else if (loc.pathname.match(/^\/products\/\d+$/)) crumbTitle = 'Edit Product'
    else if (loc.pathname.match(/^\/orders\/\d+$/)) crumbTitle = 'Order Details'
    else crumbTitle = 'Page'
  }

  const parentMatch =
    loc.pathname.match(/^\/products\/\d+$/) ? { to: '/products', label: 'Products List' } :
    loc.pathname.match(/^\/orders\/\d+$/) ? { to: '/orders', label: 'Orders' } :
    null

  return (
    <div className="nest-crumb nest-desktop-only" style={{ padding: '0 28px', background: '#fff', borderBottom: '1px solid var(--nest-border-light)' }}>
      <NavLink to="/"><i className="fas fa-home" /> Dashboard</NavLink>
      {parentMatch ? (
        <>
          <span>\u203a</span>
          <NavLink to={parentMatch.to}>{parentMatch.label}</NavLink>
        </>
      ) : null}
      {loc.pathname !== '/' ? (
        <>
          <span>\u203a</span>
          <span style={{ color: 'var(--nest-text)' }}>{crumbTitle}</span>
        </>
      ) : null}
    </div>
  )
}
