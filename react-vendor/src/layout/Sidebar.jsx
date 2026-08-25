import { NavLink } from 'react-router-dom'
import { clearAuth } from '../services/api'

const NAV_GROUPS = [
  {
    title: 'Main',
    items: [
      { to: '/', label: 'Dashboard', icon: 'fa-gauge-high' },
    ],
  },
  {
    title: 'Sales',
    items: [
      { to: '/orders', label: 'Orders', icon: 'fa-shopping-cart' },
    ],
  },
  {
    title: 'Catalog',
    items: [
      {
        label: 'Products',
        icon: 'fa-box',
        children: [
          { to: '/products', label: 'Products List' },
          { to: '/products/new', label: 'Add Product' },
        ],
      },
    ],
  },
  {
    title: 'Finance',
    items: [
      { to: '/payments', label: 'Payments', icon: 'fa-credit-card' },
      { to: '/reviews', label: 'Reviews', icon: 'fa-star' },
    ],
  },
  {
    title: 'Settings',
    items: [
      {
        label: 'Settings',
        icon: 'fa-cog',
        children: [
          { to: '/settings/bank', label: 'Bank Information' },
          { to: '/settings/profile', label: 'Profile' },
        ],
      },
    ],
  },
  {
    title: 'Storefront',
    items: [
      { to: '/customer-dashboard', label: 'Customer Dashboard', icon: 'fa-store' },
    ],
  },
]

export default function Sidebar({ onClose }) {
  return (
    <aside className="nest-sidebar">
      <div className="nest-brand">
        <span className="nest-brand-mark">N</span>
        <span className="nest-brand-text">Nest Vendor</span>
        <button type="button" className="nest-sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <i className="fas fa-times" />
        </button>
      </div>
      <nav className="nest-nav">
        {NAV_GROUPS.map((group) => (
          <div className="nest-nav-group" key={group.title}>
            <div className="nest-nav-label">{group.title}</div>
            {group.items.map((item) => {
              if (item.children) {
                return (
                  <div className="nest-nav-sub" key={item.label}>
                    <div className="nest-nav-label">
                      <i className={`fas ${item.icon}`} style={{ marginRight: 8 }} />
                      {item.label}
                    </div>
                    {item.children.map((child) => (
                      <NavLink key={child.to} to={child.to} title={child.label} onClick={onClose}>
                        <i className="fas fa-circle-dot" style={{ fontSize: 6 }} />
                        <p>{child.label}</p>
                      </NavLink>
                    ))}
                  </div>
                )
              }
              return (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} title={item.label} onClick={onClose}>
                  <i className={`fas ${item.icon}`} />
                  <p>{item.label}</p>
                </NavLink>
              )
            })}
          </div>
        ))}
        <div className="nest-nav-group">
          <div className="nest-nav-label">Account</div>
          <button
            type="button"
            className="nest-nav-link"
            onClick={() => { clearAuth(); window.location.href = '/login' }}
            title="Logout"
          >
            <i className="fas fa-right-from-bracket" />
            <p>Log Out</p>
          </button>
        </div>
      </nav>
    </aside>
  )
}
