import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useStore } from '../context/StoreContext'
import { storeApi } from '../api'

export default function Layout() {
  const { boot, user, cart, flash, logout } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All Categories')
  const [catsOpen, setCatsOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const site = boot?.site || {}
  const cats = boot?.categories || []
  const pages = boot?.pages || []
  const support = boot?.support?.[0]
  const items = cart?.cart?.items || []
  const cartCount = items.length || boot?.cart_count || 0

  const search = (e) => {
    e.preventDefault()
    navigate(`/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}`)
  }

  return (
    <>
      {flash ? <div className={`alert alert-${flash.type}`} style={{ margin: 0, borderRadius: 0 }}>{flash.message}</div> : null}
      <header className="header-area header-style-1 header-height-2">
        <div className="header-top header-top-ptb-1 d-none d-lg-block">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-4">
                <div className="header-info">
                  <ul>
                    {pages.slice(0, 1).map((p) => <li key={p.id}><Link to={`/page/${p.slug}`}>{p.name}</Link></li>)}
                    <li><Link to="/account">My Account</Link></li>
                    <li><Link to="/shop">Need help? Call {support?.number || ''}</Link></li>
                  </ul>
                </div>
              </div>
              <div className="col-lg-4 text-center">
                {(boot?.head_ads || []).map((ad) => (
                  <span key={ad.id} className="d-none d-lg-inline">{ad.title} {ad.url ? <a href={ad.url}>Shop now</a> : null}</span>
                ))}
              </div>
              <div className="col-lg-4 text-end">
                <select className="language-dropdown-active" onChange={(e) => storeApi.currency(e.target.value)} defaultValue={boot?.currency}>
                  {(boot?.currencies || []).map((c) => <option key={c.code} value={c.code}>{c.symbol} {c.name}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="header-middle header-middle-ptb-1">
          <div className="container">
            <div className="header-wrap">
              <div className="logo logo-width-1">
                <Link to="/"><img src={site.site_logo_url || '/static/assets/imgs/theme/logo.svg'} alt={site.site_name || 'Nest'} /></Link>
              </div>
              <div className="header-right">
                <div className="search-style-2 d-none d-lg-block">
                  <form onSubmit={search}>
                    <select value={cat} onChange={(e) => setCat(e.target.value)}>
                      <option>All Categories</option>
                      {cats.map((c) => <option key={c.id}>{c.name}</option>)}
                    </select>
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for items…" required />
                    <button type="submit"><i className="fi-rs-search" /></button>
                  </form>
                </div>
                <div className="header-action-right">
                  <div className="header-action-2">
                    <div className="header-action-icon-2 d-lg-none">
                      <button type="button" className="btn btn-sm" onClick={() => setMobileOpen((v) => !v)} aria-label="Menu">☰</button>
                    </div>
                    <div className="header-action-icon-2">
                      <Link to="/cart">
                        <img alt="Cart" src="/static/assets/imgs/theme/icons/icon-cart.svg" />
                        <span className="pro-count blue">{cartCount}</span>
                      </Link>
                      <Link to="/cart"><span className="lable">Cart</span></Link>
                      <div className="cart-dropdown-wrap cart-dropdown-hover">
                        {items.length ? items.slice(0, 4).map((i) => (
                          <div className="mini-cart-item" key={i.id}>
                            {i.image_url ? <img src={i.image_url} alt="" /> : null}
                            <div>
                              <strong>{i.product_name}</strong>
                              <div className="font-sm text-muted">x{i.quantity} · ${i.line_total}</div>
                            </div>
                          </div>
                        )) : <p className="font-sm p-10">Your cart is empty</p>}
                        <div className="shopping-cart-footer">
                          <div className="shopping-cart-total"><h4>Total <span>${cart?.cart?.amount || 0}</span></h4></div>
                          <div className="shopping-cart-button">
                            <Link className="outline" to="/cart">View cart</Link>
                            <Link to="/checkout">Checkout</Link>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="header-action-icon-2">
                      <Link to={user ? '/account' : '/login'}>
                        <img src="/static/assets/imgs/theme/icons/icon-user.svg" alt="account" />
                      </Link>
                      <Link to={user ? '/account' : '/login'}><span className="lable">Account</span></Link>
                      <div className="cart-dropdown-wrap account-dropdown">
                        <ul>
                          {user ? (
                            <>
                              <li><Link to="/account"><i className="fi-rs-user mr-10" />My Orders</Link></li>
                              <li><Link to="/account/details"><i className="fi-rs-settings-sliders mr-10" />Setting</Link></li>
                              <li><button type="button" onClick={logout}>Sign out</button></li>
                            </>
                          ) : (
                            <>
                              <li><Link to="/login">Sign in</Link></li>
                              <li><Link to="/register">Register</Link></li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <form className="d-lg-none mt-10" onSubmit={search}>
              <input className="form-control" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for items…" />
            </form>
          </div>
        </div>
        <div className="header-bottom header-bottom-bg-color sticky-bar">
          <div className="container">
            <div className="header-wrap header-space-between position-relative">
              <div className="header-nav d-none d-lg-flex">
                <div className="main-categori-wrap d-none d-lg-block">
                  <button type="button" className="categories-button-active" onClick={() => setCatsOpen((v) => !v)}>
                    <span className="fi-rs-apps" /> Browse All Categories <i className="fi-rs-angle-down" />
                  </button>
                  {catsOpen ? (
                    <div className="categories-dropdown-wrap categories-dropdown-active-large font-heading">
                      <div className="d-flex categori-dropdown-inner">
                        <ul>
                          {cats.slice(0, 8).map((c) => (
                            <li key={c.id}>
                              <Link to={`/shop/super/${c.slug}`} onClick={() => setCatsOpen(false)}>
                                {c.image_url ? <img src={c.image_url} alt="" /> : null}{c.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="more_categories"><Link to="/categories" onClick={() => setCatsOpen(false)}>See all</Link></div>
                    </div>
                  ) : null}
                </div>
                <div className="main-menu main-menu-padding-1 main-menu-lh-2 d-none d-lg-block font-heading">
                  <nav>
                    <ul>
                      <li><NavLink to="/" end>Home</NavLink></li>
                      <li><NavLink to="/shop">Shop</NavLink></li>
                      <li><NavLink to="/categories">Categories</NavLink></li>
                      <li><NavLink to="/vendors">Vendors</NavLink></li>
                      <li><NavLink to="/blog">Blog</NavLink></li>
                      <li><NavLink to="/contact">Contact</NavLink></li>
                    </ul>
                  </nav>
                </div>
              </div>
              {support ? (
                <div className="hotline d-none d-lg-flex">
                  <img src="/static/assets/imgs/theme/icons/icon-headphone.svg" alt="hotline" />
                  <p>{support.number}<span>{support.work_time || '24/7 Support Center'}</span></p>
                </div>
              ) : null}
            </div>
            {mobileOpen ? (
              <nav className="d-lg-none pb-15">
                <ul className="mobile-menu">
                  <li><Link to="/" onClick={() => setMobileOpen(false)}>Home</Link></li>
                  <li><Link to="/shop" onClick={() => setMobileOpen(false)}>Shop</Link></li>
                  <li><Link to="/categories" onClick={() => setMobileOpen(false)}>Categories</Link></li>
                  <li><Link to="/vendors" onClick={() => setMobileOpen(false)}>Vendors</Link></li>
                  <li><Link to="/blog" onClick={() => setMobileOpen(false)}>Blog</Link></li>
                  <li><Link to="/contact" onClick={() => setMobileOpen(false)}>Contact</Link></li>
                </ul>
              </nav>
            ) : null}
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="main">
        <section className="newsletter mb-15 wow animate__animated animate__fadeIn">
          <div className="container">
            <div className="row">
              <div className="col-lg-12">
                <div className="position-relative newsletter-inner">
                  <div className="newsletter-content">
                    <h2 className="mb-20">Stay home & get your daily <br /> needs from our shop</h2>
                    <p className="mb-20">Start Your Daily Shopping with Nest</p>
                    <form className="form-subcriber d-flex" onSubmit={async (e) => { e.preventDefault(); const email = e.target.email.value; const r = await storeApi.newsletter(email); alert(r.message || r.detail) }}>
                      <input name="email" type="email" placeholder="Your email address" required />
                      <button className="btn" type="submit">Subscribe</button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="section-padding footer-mid">
          <div className="container pt-15 pb-20">
            <div className="row">
              <div className="col">
                <div className="widget-about font-md mb-md-3 mb-lg-3 mb-xl-0">
                  <div className="logo mb-30">
                    <Link to="/"><img src={site.site_logo_url || '/static/assets/imgs/theme/logo.svg'} alt={site.site_name} /></Link>
                  </div>
                  <ul className="contact-infor">
                    <li><strong>Address: </strong>{boot?.contact?.full_address}</li>
                    <li><strong>Call Us:</strong> {boot?.contact?.phone}</li>
                    <li><strong>Email:</strong> {boot?.contact?.email}</li>
                    <li><strong>Hours:</strong> {boot?.contact?.work_time}</li>
                  </ul>
                </div>
              </div>
              <div className="footer-link-widget col">
                <h4 className="widget-title">Company</h4>
                <ul className="footer-list font-sm">
                  {pages.slice(0, 7).map((p) => <li key={p.id}><Link to={`/page/${p.slug}`}>{p.name}</Link></li>)}
                </ul>
              </div>
              <div className="footer-link-widget col">
                <h4 className="widget-title">Account</h4>
                <ul className="footer-list font-sm">
                  <li><Link to="/account">My Account</Link></li>
                  <li><Link to="/cart">View Cart</Link></li>
                  <li><Link to="/shop">Shop</Link></li>
                  <li><a href="http://localhost:5174/register">Become a Vendor</a></li>
                  <li><a href="http://localhost:5174/login">Vendor Login</a></li>
                  <li><Link to="/contact">Contact Us</Link></li>
                </ul>
              </div>
              <div className="footer-link-widget col">
                <h4 className="widget-title">Popular</h4>
                <ul className="footer-list font-sm">
                  {cats.slice(0, 7).map((c) => <li key={c.id}><Link to={`/shop/super/${c.slug}`}>{c.name}</Link></li>)}
                </ul>
              </div>
            </div>
          </div>
        </section>
        <div className="container pb-30 wow animate__animated animate__fadeIn">
          <div className="row align-items-center">
            <div className="col-12 mb-30">
              <div className="footer-bottom" />
            </div>
            <div className="col-xl-4 col-lg-6 col-md-6">
              <p className="font-sm mb-0">&copy; {new Date().getFullYear()}, <strong className="text-brand">{site.site_name || 'Nest'}</strong> — All rights reserved</p>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
