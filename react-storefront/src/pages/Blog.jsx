import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { storeApi } from '../api'

export default function Blog({ detail }) {
  const { slug } = useParams()
  const [data, setData] = useState(null)
  const [comment, setComment] = useState({ name: '', email: '', body: '' })
  useEffect(() => {
    if (detail) storeApi.post(slug).then(setData).catch(console.error)
    else {
      const q = slug ? `?category=${slug}` : ''
      storeApi.blog(q).then(setData).catch(console.error)
    }
  }, [slug, detail])
  if (detail && data?.post) {
    const p = data.post
    return (
      <main className="container mt-50 mb-50">
        <div className="row">
          <div className="col-lg-8">
            <h1>{p.title}</h1>
            {p.image_url ? <img src={p.image_url} alt={p.title} /> : null}
            <div dangerouslySetInnerHTML={{ __html: p.content || '' }} />
            <h4 className="mt-30">Comments</h4>
            {(data.comments || []).map((c) => <p key={c.id}><strong>{c.name}</strong> {c.body}</p>)}
            <form onSubmit={async (e) => { e.preventDefault(); await storeApi.comment(slug, comment); storeApi.post(slug).then(setData) }}>
              <input className="form-control mb-10" placeholder="Name" onChange={(e) => setComment({ ...comment, name: e.target.value })} />
              <input className="form-control mb-10" placeholder="Email" onChange={(e) => setComment({ ...comment, email: e.target.value })} />
              <textarea className="form-control mb-10" placeholder="Comment" onChange={(e) => setComment({ ...comment, body: e.target.value })} />
              <button className="btn">Post comment</button>
            </form>
          </div>
          <aside className="col-lg-4">
            <h4>Related</h4>
            {(data.related || []).map((r) => <p key={r.id}><Link to={`/blog/${r.slug}`}>{r.title}</Link></p>)}
          </aside>
        </div>
      </main>
    )
  }
  return (
    <main className="container mt-50 mb-50">
      <h1>Blog</h1>
      <div className="row">
        <div className="col-lg-8">
          {(data?.results || []).map((p) => (
            <article key={p.id} className="mb-30">
              {p.image_url ? <img src={p.image_url} alt={p.title} /> : null}
              <h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3>
              <p>{p.category_name} · {p.author_name}</p>
            </article>
          ))}
        </div>
        <aside className="col-lg-4">
          <h4>Categories</h4>
          {(data?.categories || []).map((c) => <p key={c.id}><Link to={`/blog/category/${c.slug}`}>{c.name}</Link></p>)}
        </aside>
      </div>
    </main>
  )
}
