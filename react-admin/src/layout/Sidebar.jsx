import { NavLink } from 'react-router-dom'
import { GROUPS, NAV_ICON } from '../config/navigation'
import { clearAuth } from '../services/api'

function iconFor(to) { return NAV_ICON[to] || 'fa-circle' }

export default function Sidebar({ onClose }) {
  return (
    <aside className="nest-sidebar">
      <div className="nest-brand">
        <span className="nest-brand-mark">N</span>
        <span className="nest-brand-text">Nest Admin</span>
        <button type="button" className="nest-sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <i className="fas fa-times" />
        </button>
      </div>
      <nav className="nest-nav">
        {GROUPS.map((group) => (
          <div className="nest-nav-group" key={group.title}>
            <div className="nest-nav-label">{group.title}</div>
            {group.items.map((item) => {
              if (item.children) {
                return (
                  <div className="nest-nav-sub" key={item.title}>
                    <div className="nest-nav-label">{item.title}</div>
                    {item.children.map(([to, label]) => (
                      <NavLink key={to} to={to} title={label} onClick={onClose}>
                        <i className={`fas ${iconFor(to)}`} />
                        <p>{label}</p>
                      </NavLink>
                    ))}
                  </div>
                )
              }
              const [to, label] = item
              return (
                <NavLink key={to} to={to} end={to === '/'} title={label} onClick={onClose}>
                  <i className={`fas ${iconFor(to)}`} />
                  <p>{label}</p>
                </NavLink>
              )
            })}
          </div>
        ))}
        <div className="nest-nav-group">
          <div className="nest-nav-label">Account</div>
          <NavLink to="/password" title="Change Password" onClick={onClose}>
            <i className="fas fa-lock" />
            <p>Change Password</p>
          </NavLink>
          <button
            type="button"
            className="nest-nav-link"
            onClick={() => { clearAuth(); window.location.href = '/login' }}
            title="Logout"
          >
            <i className="fas fa-sign-out-alt" />
            <p>Log Out</p>
          </button>
        </div>
      </nav>
    </aside>
  )
}
