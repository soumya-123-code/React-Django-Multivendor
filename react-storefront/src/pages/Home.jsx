import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { storeApi } from '../api'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'

export default function Home() {
  const { boot } = useStore()
  const [home, setHome] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { storeApi.home().then(setHome).catch((e) => setError(e.message)) }, [])
  const products = home?.products || []
  const cats = home?.super_categories || boot?.categories || []
  const slides = home?.carousels || []
  return (
    <main className="main">
      {error ? <div className="container mt-20"><div className="alert alert-danger">{error}</div></div> : null}
      {!home && !error ? <div className="container mt-20"><p>Loading storefront…</p></div> : null}
      <section className="home-slider position-relative mb-30">
        <div className="container">
          <div className="row">
            <div className="col-lg-2 d-none d-lg-flex">
              <div className="categories-dropdown-wrap style-2 font-heading mt-30">
                <div className="d-flex categori-dropdown-inner">
                  <ul>
                    {cats.slice(0, 10).map((c) => (
                      <li key={c.id}>
                        <Link to={`/shop/super/${c.slug}`}>{c.image_url ? <img src={c.image_url} alt="" /> : null}{c.name}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="more_categories"><Link to="/categories">Show more…</Link></div>
              </div>
            </div>
            <div className="col-lg-7">
              <div className="home-slide-cover mt-30">
                {slides.length ? slides.map((c) => (
                  <div key={c.id} className="single-hero-slider single-animation-wrap" style={{ backgroundImage: `url(${c.image_url})`, minHeight: 420, padding: 50, backgroundSize: 'cover', borderRadius: 15 }}>
                    <h1 className="display-2 mb-40">{c.title}</h1>
                    <p className="mb-30">{c.subtitle || 'Sign up for the daily newsletter'}</p>
                    <a className="btn" href={c.url || '/shop'}>Shop now</a>
                  </div>
                )) : (
                  <div className="hero-slider-1 style-4 dot-style-1 dot-style-1-position-1" style={{ minHeight: 420, padding: 50, background: '#f2fce4', borderRadius: 15 }}>
                    <h1 className="display-2 mb-40">Don't miss amazing<br />grocery deals</h1>
                    <p className="mb-30">Sign up for the daily newsletter</p>
                    <Link className="btn" to="/shop">Shop now</Link>
                  </div>
                )}
              </div>
            </div>
            <div className="col-lg-3">
              {(home?.ads_right || []).map((ad) => (
                <div key={ad.id} className="banner-img style-4 mt-30">
                  {ad.image_url ? <img src={ad.image_url} alt="" /> : null}
                  <div className="banner-text"><h4 className="mb-10">{ad.title}</h4><a className="btn btn-xs" href={ad.url || '/shop'}>Shop Now <i className="fi-rs-arrow-small-right" /></a></div>
                </div>
              ))}
              {(home?.ads_left || []).map((ad) => (
                <div key={ad.id} className="banner-img style-5 mt-15">
                  {ad.image_url ? <img src={ad.image_url} alt="" /> : null}
                  <div className="banner-text"><h5>{ad.title}</h5><a className="btn btn-xs" href={ad.url || '/shop'}>Shop Now</a></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="popular-categories section-padding">
        <div className="container">
          <div className="section-title">
            <div className="title"><h3>Featured Categories</h3></div>
          </div>
          <div className="carausel-8-columns-cover">
            <div className="row">
              {(home?.main_categories || []).slice(0, 10).map((c) => (
                <div className="col-lg-1-5 col-md-4 col-6 mb-20" key={c.id}>
                  <div className="card-2 wow animate__animated animate__fadeInUp">
                    <figure className="img-hover-scale overflow-hidden">
                      <Link to={`/shop/main/${c.slug}`}>{c.image_url ? <img src={c.image_url} alt={c.name} /> : null}</Link>
                    </figure>
                    <h6><Link to={`/shop/main/${c.slug}`}>{c.name}</Link></h6>
                    <span>{c.product_count ? `${c.product_count} items` : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      {(home?.ads_middle || []).length ? (
        <section className="banners mb-25">
          <div className="container">
            <div className="row">
              {home.ads_middle.slice(0, 3).map((ad) => (
                <div className="col-lg-4 col-md-6" key={ad.id}>
                  <div className="banner-img wow fadeIn animated">
                    {ad.image_url ? <img src={ad.image_url} alt="" /> : null}
                    <div className="banner-text"><h4>{ad.title}</h4><a className="btn btn-xs" href={ad.url || '/shop'}>Shop Now</a></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <section className="product-tabs section-padding position-relative">
        <div className="container">
          <div className="section-title style-2 wow animate__animated animate__fadeIn">
            <h3>Popular Products</h3>
          </div>
          <div className="row product-grid-4">
            {products.map((p) => (
              <div className="col-lg-1-5 col-md-4 col-6" key={p.id}><ProductCard product={p} /></div>
            ))}
          </div>
        </div>
      </section>
      {(home?.ads_suppliers || []).length ? (
        <section className="section-padding">
          <div className="container">
            <div className="section-title mb-20"><h3>Shop by Brands</h3></div>
            <div className="row">
              {home.ads_suppliers.slice(0, 4).map((ad) => (
                <div className="col-lg-3" key={ad.id}>
                  <div className="banner-img style-6">
                    {ad.image_url ? <img src={ad.image_url} alt="" /> : null}
                    <div className="banner-text"><h6 className="mb-5">{ad.title}</h6><a href={ad.url || '/vendors'}>Go to supplier</a></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {(home?.deal_time || []).length ? (
        <section className="section-padding pb-5">
          <div className="container">
            <div className="section-title wow animate__animated animate__fadeIn"><h3>Deals Of The Day</h3></div>
            <div className="row">
              {home.deal_time.map((d) => (
                <div className="col-xl-3 col-lg-4 col-md-6" key={d.id}>
                  <div className="product-cart-wrap style-2 wow animate__animated animate__fadeInUp">
                    <div className="product-img-action-wrap">
                      <div className="product-img">
                        {d.image_url ? <img src={d.image_url} alt={d.title} /> : null}
                      </div>
                    </div>
                    <div className="product-content-wrap">
                      <h4>{d.title}</h4>
                      <div className="product-price mt-10">
                        <span>${d.price}</span>
                        {d.discount_price ? <span className="old-price">${d.discount_price}</span> : null}
                      </div>
                      <p className="font-sm text-muted">{d.supplier}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {(home?.new_products || []).length ? (
        <section className="section-padding">
          <div className="container">
            <div className="section-title"><h3>New Arrivals</h3></div>
            <div className="row">
              {home.new_products.map((p) => (
                <div className="col-lg-1-5 col-md-4 col-6" key={p.id}><ProductCard product={p} /></div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  )
}
