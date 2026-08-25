import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { storeApi } from '../api'
import ProductCard from '../components/ProductCard'

export default function Vendors({ detail }) {
  const { slug } = useParams()
  const [data, setData] = useState(null)
  useEffect(() => {
    if (detail) storeApi.vendor(slug).then(setData).catch(console.error)
    else storeApi.vendors().then(setData).catch(console.error)
  }, [slug, detail])
  if (detail && data?.vendor) {
    const v = data.vendor
    return (
      <main className="container mt-50">
        <h1>{v.display_name || v.username}</h1>
        <p>{v.bio}</p>
        <div className="row">{(data.products || []).map((p) => <div className="col-lg-3" key={p.id}><ProductCard product={p} /></div>)}</div>
      </main>
    )
  }
  return (
    <main className="container mt-50 mb-50">
      <h1>Stores</h1>
      <div className="row">
        {(data?.results || []).map((v) => (
          <div className="col-lg-3" key={v.id}>
            <Link to={`/vendor/${v.slug}`}><img src={v.image_url} alt="" /><h4>{v.display_name || v.username}</h4></Link>
            <p>{v.product_count} products</p>
          </div>
        ))}
      </div>
    </main>
  )
}
