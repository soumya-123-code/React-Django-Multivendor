import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import VendorLayout from '../../layout/VendorLayout'
import { api, getToken, apiBase } from '../../services/api'
import { toast } from '../../components/ui/Toast'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import FilterBar from '../../components/table/FilterBar'
import DataTable from '../../components/table/DataTable'
import Pagination from '../../components/table/Pagination'
import Dropdown from '../../components/ui/Dropdown'
import Modal from '../../components/ui/Modal'
import Avatar from '../../components/ui/Avatar'

export default function ProductList() {
  const nav = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState(null)

  const load = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (q) params.append('q', q)
    params.append('page', page)
    api(`/vendor/products/${params.toString() ? `?${params.toString()}` : ''}`)
      .then((res) => setItems(Array.isArray(res) ? res : (res?.results || res?.products || [])))
      .finally(() => setLoading(false))
  }
  useEffect(load, [q, page])

  const confirmDelete = async () => {
    if (!deleteId) return
    try {
      await api(`/vendor/products/${deleteId}/`, { method: 'DELETE' })
      toast('Product deleted', 'success')
      setDeleteId(null)
      load()
    } catch (e) {
      toast(e.message || 'Failed to delete', 'error')
    }
  }

  const rows = items
  const columns = [
    {
      key: 'product_name',
      label: 'Product',
      render: (v, row) => v || row.name || 'Product',
    },
    {
      key: 'price',
      label: 'Price',
      render: (v, row) => {
        const price = row.PRDPrice != null ? row.PRDPrice : row.price
        return <strong style={{ fontWeight: 700 }}>${Number(price || 0).toFixed(2)}</strong>
      },
    },
    {
      key: 'available',
      label: 'Stock',
      render: (v, row) => {
        const stock = row.available
        const tone = stock > 10 ? 'success' : stock > 0 ? 'warning' : 'danger'
        return <Badge tone={tone}>{stock == null ? '—' : `${stock} in stock`}</Badge>
      },
    },
    {
      key: 'PRDISactive',
      label: 'Status',
      render: (v, row) => {
        const active = v != null ? v : (row.active ?? row.is_active ?? true)
        return <Badge value={active === 1 || active === true ? 'Active' : 'Inactive'} />
      },
    },
  ]

  return (
    <VendorLayout title="Products List">
      <div className="nest-page-head">
        <div>
          <h2>Products List</h2>
          <p>Manage your product catalog</p>
        </div>
        <Button as={Link} to="/products/new" icon="fa-plus">Add Product</Button>
      </div>

      <FilterBar
        query={q}
        onQueryChange={setQ}
        onSearch={() => { setPage(1); load() }}
        searchPlaceholder="Search products..."
        onClear={() => { setQ(''); setPage(1) }}
        onRefresh={load}
      />

      <Card>
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          titleKey="product_name"
          onRowClick={(row) => nav(`/products/${row.id}`)}
          actions={(row) => [
            <Button key="edit" as={Link} to={`/products/${row.id}`} size="sm" variant="edit" icon="fa-pen" />,
            <Dropdown
              key="more"
              trigger={<Button size="sm" variant="ghost" icon="fa-ellipsis-v" />}
              items={[
                { label: 'Edit', icon: 'fa-pen', onClick: () => nav(`/products/${row.id}`) },
                'divider',
                { label: 'Delete', icon: 'fa-trash', danger: true, onClick: () => setDeleteId(row.id) },
              ]}
            />,
          ]}
          empty={
            <div className="nest-empty">
              <div className="nest-empty-icon"><i className="fas fa-box-open" /></div>
              <h3>No products yet</h3>
              <p>Add your first product to start selling.</p>
              <Button as={Link} to="/products/new" icon="fa-plus">Add Product</Button>
            </div>
          }
        />
        {rows.length ? (
          <div className="nest-foot">
            <Pagination
              page={page}
              pageSize={10}
              total={rows.length < 10 ? rows.length : rows.length + 1}
              onChangePage={setPage}
            />
          </div>
        ) : null}
      </Card>

      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Product?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete} icon="fa-trash">Delete</Button>
          </>
        }
      >
        <p style={{ textAlign: 'center', color: 'var(--nest-muted)', margin: 0 }}>
          This will permanently delete the product and cannot be undone.
        </p>
      </Modal>
    </VendorLayout>
  )
}
