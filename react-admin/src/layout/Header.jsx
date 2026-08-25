import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

export default function Header({ me, collapsed, onToggleNav, crumbTitle }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const name = me?.username || 'Admin'
  const initial = (me?.first_name || me?.username || 'A').slice(0, 1).toUpperCase()
  const role = me?.is_superuser ? 'Super Admin' : (me?.is_staff ? 'Staff' : (me?.role || 'Admin'))

  const doSearch = (e) => {
    e.preventDefault()
    if (!q.trim()) return
    navigate(`/r/products?search=${encodeURIComponent(q.trim())}`)
  }

  return (
    <header className="nest-header">
      <button type="button" className="nest-menu-btn" onClick={onToggleNav} aria-label="Toggle menu">
        <i className={`fas ${collapsed ? 'fa-outdent' : 'fa-indent'}`} />
      </button>
      <h1 className="nest-desktop-only">{crumbTitle}</h1>
      <form className="nest-search" onSubmit={doSearch}>
        <i className="fas fa-search" style={{ color: 'var(--nest-muted)', fontSize: 13 }} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products, orders, users..."
        />
        <button type="submit" aria-label="Search"><i className="fas fa-arrow-right" /></button>
      </form>
      <div className="nest-header-actions">
        <button type="button" className="nest-icon-btn" title="Notifications" aria-label="Notifications">
          <i className="far fa-bell" />
        </button>
        <NavLink to="/password" className="nest-user" title="Profile">
          <span className="nest-avatar">{initial}</span>
          <div>
            <strong>{name}</strong>
            <small>{role}</small>
          </div>
        </NavLink>
      </div>
    </header>
  )
}
