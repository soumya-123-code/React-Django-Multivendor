import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { storeApi } from '../api'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'

export default function Product() {
  const { slug } = useParams()
  const { addToCart, user, notify } = useStore()
  const [data, setData] = useState(null)
  const [qty, setQty] = useState(1)
  const [size, setSize] = useState('')
  const [rate, setRate] = useState(5)
  const [comment, setComment] = useState('')
  const [activeImg, setActiveImg] = useState('')
  useEffect(() => {
    storeApi.product(slug).then((d) => {
      setData(d)
      const imgs = d.product?.additional_images || d.product?.gallery || [d.product?.image_url]
      setActiveImg(imgs[0] || d.product?.image_url)
    }).catch(console.error)
  }, [slug])
  if (!data?.product) return <main className="container mt-50">Loading product…</main>
  const p = data.product
  const images = p.additional_images?.length ? p.additional_images : (p.gallery || [p.image_url])
  const reviews = p.ratings || p.reviews_list || []
  const submitRate = async (e) => {
    e.preventDefault()
    if (!user) return notify('Please login first', 'warning')
    await storeApi.rate({ product_id: p.id, rate, comment, product_rate: rate, client_comment: comment })
    notify('Review saved', 'success')
    storeApi.product(slug).then(setData)
  }
  return (
    <main className="main">
      <div className="page-header breadcrumb-wrap">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link><span />
            <Link to="/shop">Shop</Link><span />
            {p.product_name}
          </div>
        </div>
      </div>
      <div className="container mb-30">
        <div className="row">
          <div className="col-xl-10 col-lg-12 m-auto">
            <div className="product-detail accordion-detail">
              <div className="row mb-50 mt-30">
                <div className="col-md-6 col-sm-12 col-xs-12 mb-md-0 mb-sm-5">
                  <div className="detail-gallery">
                    <img src={activeImg || p.image_url} alt={p.product_name} style={{ width: '100%', borderRadius: 15 }} />
                    <div className="row mt-10">
                      {images.filter(Boolean).map((src) => (
                        <div className="col-3" key={src}>
                          <img src={src} alt="" style={{ cursor: 'pointer', borderRadius: 8, border: activeImg === src ? '2px solid #3bb77e' : '1px solid #ececec' }} onClick={() => setActiveImg(src)} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="col-md-6 col-sm-12 col-xs-12">
                  <div className="detail-info pr-30 pl-30">
                    <h2 className="title-detail">{p.product_name}</h2>
                    <div className="product-detail-rating">
                      <div className="product-rate-cover">
                        <div className="product-rate d-inline-block">
                          <div className="product-rating" style={{ width: `${p.rating || 0}%` }} />
                        </div>
                        <span className="font-small ml-5 text-muted">({p.reviews || 0} reviews)</span>
                      </div>
                    </div>
                    <div className="clearfix product-price-cover">
                      <div className="product-price primary-color float-left">
                        <span className="current-price text-brand">${Number(p.price || 0).toFixed(2)}</span>
                        {p.discount_price ? <span className="old-price font-md ml-15">${Number(p.discount_price).toFixed(2)}</span> : null}
                      </div>
                    </div>
                    <div className="short-desc mb-20"><p className="font-lg">{p.description}</p></div>
                    <ul className="product-meta font-xs color-grey mt-20">
                      {p.sku ? <li>SKU: <span className="text-brand">{p.sku}</span></li> : null}
                      {p.vendor_name ? <li>Vendor: <Link to={`/vendor/${p.vendor_slug}`}>{p.vendor_name}</Link></li> : null}
                      <li>Stock: <span className="text-brand">{p.available} items</span></li>
                    </ul>
                    {(p.sizes || []).length ? (
                      <div className="attr-detail attr-size mb-20">
                        <strong className="mr-10">Size / Weight: </strong>
                        {p.sizes.map((s) => (
                          <button key={s} type="button" className={`btn btn-sm mr-10 ${size === s ? 'btn' : ''}`} onClick={() => setSize(s)}>{s}</button>
                        ))}
                      </div>
                    ) : null}
                    <div className="detail-extralink mb-30 d-flex align-items-center" style={{ gap: 12 }}>
                      <div className="nest-qty">
                        <button type="button" onClick={() => setQty(Math.max(1, Number(qty) - 1))}>-</button>
                        <input type="number" min="1" max={p.available || 99} value={qty} onChange={(e) => setQty(e.target.value)} />
                        <button type="button" onClick={() => setQty(Number(qty) + 1)}>+</button>
                      </div>
                      <button className="button button-add-to-cart" type="button" onClick={() => addToCart(p.id, qty, size)}>Add to cart</button>
                    </div>
                    {data.rating_bars ? (
                      <div className="mb-20">
                        {[5, 4, 3, 2, 1].map((n) => <p key={n} className="font-sm">{n} star: {data.rating_bars[n] || 0}%</p>)}
                      </div>
                    ) : null}
                    <div dangerouslySetInnerHTML={{ __html: p.content || '' }} />
                  </div>
                </div>
              </div>
              <div className="product-info">
                <h4 className="section-title style-1 mb-30">Reviews</h4>
                {reviews.length ? reviews.map((r) => (
                  <div className="single-comment mb-20" key={r.id}>
                    <div className="desc"><strong>{r.client}</strong> <span className="status-badge">{r.rate}/5</span><p>{r.comment}</p></div>
                  </div>
                )) : <p className="text-muted">No reviews yet.</p>}
                <form onSubmit={submitRate} className="mt-20">
                  <label className="form-label">Your rating</label>
                  <select className="form-control mb-10" value={rate} onChange={(e) => setRate(e.target.value)}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select>
                  <textarea className="form-control" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Your review" />
                  <button className="btn mt-15" type="submit">Submit review</button>
                </form>
              </div>
              {(data.related || []).length ? (
                <div className="row mt-60">
                  <h4 className="section-title style-1 mb-30">Related products</h4>
                  {(data.related || []).map((item) => <div className="col-lg-1-5 col-md-4 col-6" key={item.id}><ProductCard product={item} /></div>)}
                </div>
              ) : null}
              {(data.vendor_products || []).length ? (
                <div className="row mt-40">
                  <h4 className="section-title style-1 mb-30">From this vendor</h4>
                  {(data.vendor_products || []).map((item) => <div className="col-lg-1-5 col-md-4 col-6" key={item.id}><ProductCard product={item} /></div>)}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
