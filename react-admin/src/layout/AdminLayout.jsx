import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, getToken } from '../services/api'
import Sidebar from './Sidebar'
import Header from './Header'
import Breadcrumb from './Breadcrumb'
import MobileNavigation from './MobileNavigation'
import { resourceTitle } from '../config/navigation'

export default function AdminLayout({ children, title }) {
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
  useEffect(() => { api('/auth/me/').then(setMe).catch(() => {}) }, [])
  if (!getToken()) return <Navigate to="/login" />

  let crumbTitle = title
  if (!crumbTitle) {
    if (loc.pathname === '/') crumbTitle = 'Dashboard'
    else if (loc.pathname === '/password') crumbTitle = 'Change Password'
    else if (loc.pathname.match(/\/r\/groups\/(new|\d+)/)) crumbTitle = 'Group'
    else {
      const slug = loc.pathname.replace('/r/', '').replace(/\/.*/, '')
      const rt = resourceTitle(slug)
      const isNew = loc.pathname.endsWith('/new')
      const isEdit = !isNew && /\/r\/[^/]+\/\d+/.test(loc.pathname)
      if (isNew) crumbTitle = `New ${rt}`
      else if (isEdit) crumbTitle = `Edit ${rt}`
      else crumbTitle = rt
    }
  }

  const toggleNav = () => {
    if (window.innerWidth < 768) setMobileOpen((v) => !v)
    else setCollapsed((v) => !v)
  }

  const shellClass = [
    'nest-shell',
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
        <MobileNavigation />
      </div>
    </div>
  )
}
