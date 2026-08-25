import { NavLink, useLocation } from 'react-router-dom'
import { resourceTitle } from '../config/navigation'

export default function Breadcrumb({ title }) {
  const loc = useLocation()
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
  return (
    <div className="nest-crumb nest-desktop-only" style={{ padding: '0 28px', background: '#fff', borderBottom: '1px solid var(--nest-border-light)' }}>
      <NavLink to="/"><i className="fas fa-home" /> Dashboard</NavLink>
      <span>›</span>
      <span style={{ color: 'var(--nest-text)' }}>{crumbTitle}</span>
    </div>
  )
}
