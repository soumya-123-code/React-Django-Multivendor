import { NavLink } from 'react-router-dom'
import { BOTTOM_NAV } from '../config/navigation'

export default function MobileNavigation() {
  return (
    <nav className="nest-bottom-nav">
      {BOTTOM_NAV.map(([to, label, icon]) => (
        <NavLink key={to} to={to} end={to === '/'} title={label}>
          <i className={`fas ${icon}`} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
