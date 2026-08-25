import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { storeApi } from '../api'

export default function CmsPage() {
  const { slug } = useParams()
  const [page, setPage] = useState(null)
  useEffect(() => { storeApi.page(slug).then(setPage).catch(console.error) }, [slug])
  if (!page) return null
  return (
    <main className="container mt-50 mb-50">
      <h1>{page.name}</h1>
      <div dangerouslySetInnerHTML={{ __html: page.content || '' }} />
    </main>
  )
}
