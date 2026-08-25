import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, getToken } from '../services/api'
import Sidebar from './Sidebar'
import Header from './Header'
import Breadcrumb from './Breadcrumb'
import MobileNav from './MobileNav'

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

export default function VendorLayout({ children, title }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [me, setMe] = useState(null)
  const loc = useLocation()

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [loc.pathname])
  useEffect(() => { api('/vendor/me/').then(setMe).catch(() => {}) }, [])
  if (!getToken()) return <Navigate to="/login" />

  let crumbTitle = title
  if (!crumbTitle) {
    if (CRUMB_MAP[loc.pathname]) crumbTitle = CRUMB_MAP[loc.pathname]
    else if (loc.pathname.match(/^\/products\/\d+$/)) crumbTitle = 'Edit Product'
    else if (loc.pathname.match(/^\/orders\/\d+$/)) crumbTitle = 'Order Details'
    else crumbTitle = 'Page'
  }

  const toggleNav = () => {
    if (window.innerWidth < 768) setMobileOpen((v) => !v)
    else setCollapsed((v) => !v)
  }

  const shellClass = [
    'vendor-shell',
    collapsed ? 'is-collapsed' : '',
    mobileOpen ? 'is-mobile-open' : '',
  ].filter(Boolean).join(' ')

  return (
    <div className={shellClass}>
      <div className="nest-backdrop" onClick={() => setMobileOpen(false)} />
      <Sidebar onClose={() => setMobileOpen(false)} />
      <div className="nest-main">
        <Header
          me={me}
          collapsed={mobileOpen || collapsed}
          onToggleNav={toggleNav}
          crumbTitle={crumbTitle}
        />
        {loc.pathname !== '/' && <Breadcrumb title={crumbTitle} />}
        <div className="nest-content">{children}</div>
        <MobileNav />
      </div>
    </div>
  )
}
