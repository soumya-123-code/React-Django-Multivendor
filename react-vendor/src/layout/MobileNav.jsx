import { NavLink } from 'react-router-dom'

const BOTTOM_NAV = [
  { to: '/', label: 'Home', icon: 'fa-house' },
  { to: '/orders', label: 'Orders', icon: 'fa-shopping-cart' },
  { to: '/products', label: 'Products', icon: 'fa-box' },
  { to: '/payments', label: 'Payments', icon: 'fa-credit-card' },
  { to: '/settings/profile', label: 'Profile', icon: 'fa-user' },
]

export default function MobileNav() {
  return (
    <nav className="nest-bottom-nav">
      {BOTTOM_NAV.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === '/'} title={item.label}>
          <i className={`fas ${item.icon}`} />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
