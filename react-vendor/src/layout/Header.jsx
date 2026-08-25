import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import Dropdown from '../components/ui/Dropdown'
import { clearAuth } from '../services/api'

export default function Header({ me, collapsed, onToggleNav, crumbTitle }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const [vendor, setVendor] = useState(me)

  useEffect(() => {
    if (!me) {
      api('/vendor/me/').then(setVendor).catch(() => {})
    }
  }, [me])

  const name = vendor?.username || vendor?.shop_name || 'Vendor'
  const initial = (vendor?.shop_name || vendor?.username || 'V').slice(0, 1).toUpperCase()

  const doSearch = (e) => {
    e.preventDefault()
    if (!q.trim()) return
    navigate(`/products?search=${encodeURIComponent(q.trim())}`)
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
          placeholder="Search products, orders..."
        />
        <button type="submit" aria-label="Search"><i className="fas fa-arrow-right" /></button>
      </form>
      <div className="nest-header-actions">
        <Dropdown
          trigger={
            <button type="button" className="nest-icon-btn" title="Language" aria-label="Language">
              <i className="fas fa-globe" />
            </button>
          }
          items={[
            { label: 'English', icon: 'fa-check' },
            { label: 'Spanish', icon: 'fa-language' },
            { label: 'French', icon: 'fa-language' },
            { label: 'Arabic', icon: 'fa-language' },
          ]}
        />
        <button type="button" className="nest-icon-btn" title="Notifications" aria-label="Notifications">
          <i className="far fa-bell" />
        </button>
        <NavLink to="/settings/profile" className="nest-user" title="Profile">
          <span className="nest-avatar">{initial}</span>
          <div>
            <strong>{name}</strong>
            <small>Vendor</small>
          </div>
        </NavLink>
      </div>
    </header>
  )
}
