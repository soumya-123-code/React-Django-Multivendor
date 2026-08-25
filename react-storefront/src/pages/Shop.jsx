import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { storeApi } from '../api'
import ProductCard from '../components/ProductCard'

export default function Shop({ type, listOnly }) {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const [data, setData] = useState({ results: [], count: 0, page: 1 })
  const [cats, setCats] = useState(null)
  const [orderBy, setOrderBy] = useState('-id')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { storeApi.categories().then(setCats).catch(console.error) }, [])
  useEffect(() => {
    const q = new URLSearchParams()
    if (params.get('q')) q.set('q', params.get('q'))
    if (params.get('category')) q.set('category', params.get('category'))
    q.set('order_by', orderBy)
    q.set('page', page)
    q.set('limit', 12)
    if (type && slug) q.set('cat_type', type === 'super' ? 'super' : type === 'main' ? 'main' : type === 'mini' ? 'mini' : 'sub')
    const lists = [...(cats?.super || []), ...(cats?.main || []), ...(cats?.sub || []), ...(cats?.mini || []), ...(cats?.tree || [])]
    const mapping = lists.find((c) => c.slug === slug)
    if (mapping) q.set('cat_id', mapping.id)
    setLoading(true)
    setError('')
    storeApi.products(`?${q.toString()}`).then(setData).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [slug, type, params, cats, orderBy, page])
  return (
    <main className="main">
      <div className="page-header breadcrumb-wrap">
        <div className="container"><div className="breadcrumb"><Link to="/">Home</Link><span /> Shop</div></div>
      </div>
      <div className="container mb-30 mt-50">
        <div className="row">
          <div className="col-lg-3 primary-sidebar sticky-sidebar">
            <div className="sidebar-widget widget-category-2 mb-30">
              <h5 className="section-title style-1 mb-30">Category</h5>
              <ul>
                {(cats?.super || []).map((c) => <li key={c.id}><Link to={`/shop/super/${c.slug}`}>{c.name}</Link></li>)}
              </ul>
            </div>
            {(cats?.shop_ads || []).map((ad) => (
              <div className="banner-img wow fadeIn mb-lg-0 animated" key={ad.id}>
                <img src={ad.image_url} alt="" />
                <div className="banner-text"><h4>{ad.title}</h4></div>
              </div>
            ))}
          </div>
          <div className="col-lg-9">
            {listOnly ? <h2>All Categories</h2> : <h1 className="heading-2 mb-10">{data.count || 0} Products</h1>}
            <div className="shop-product-fillter mb-30">
              <div className="totall-product"><p>We found <strong className="text-brand">{data.count || 0}</strong> items for you!</p></div>
              <select className="form-control" value={orderBy} onChange={(e) => { setOrderBy(e.target.value); setPage(1) }}>
                <option value="-id">Latest</option>
                <option value="PRDPrice">Price: Low to High</option>
                <option value="-PRDPrice">Price: High to Low</option>
                <option value="product_name">Name</option>
              </select>
            </div>
            {error ? <div className="alert alert-danger">{error}</div> : null}
            {loading ? <p>Loading products…</p> : null}
            {!loading && !(data.results || []).length ? <div className="nest-empty"><p>No products found.</p><Link className="btn" to="/shop">Clear filters</Link></div> : null}
            <div className="row">
              {(data.results || []).map((p) => (
                <div className="col-lg-4 col-md-4 col-12 col-sm-6" key={p.id}><ProductCard product={p} /></div>
              ))}
            </div>
            <div className="pagination-area mt-20">
              <button className="btn btn-sm mr-10" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
              <span>Page {data.page || page}</span>
              <button className="btn btn-sm ml-10" disabled={data.max} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
