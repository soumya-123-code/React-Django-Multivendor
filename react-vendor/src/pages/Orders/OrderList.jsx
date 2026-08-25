import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import VendorLayout from '../../layout/VendorLayout'
import { api } from '../../services/api'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import FilterBar from '../../components/table/FilterBar'
import DataTable from '../../components/table/DataTable'
import Pagination from '../../components/table/Pagination'
import Avatar from '../../components/ui/Avatar'

export default function OrderList() {
  const nav = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const load = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (q) params.append('q', q)
    if (statusFilter) params.append('status', statusFilter)
    params.append('page', page)
    api(`/vendor/orders/${params.toString() ? `?${params.toString()}` : ''}`)
      .then((res) => setItems(Array.isArray(res) ? res : (res?.results || res?.orders || [])))
      .finally(() => setLoading(false))
  }
  useEffect(load, [q, statusFilter, page])

  const rows = items
  const columns = [
    { key: 'id', label: 'Order', render: (_, row) => <span className="nest-cell-title">#NST-{String(row.id).padStart(4, '0')}</span> },
    {
      key: 'client',
      label: 'Customer',
      render: (_, row) => {
        const name = row.client || row.email_client || 'Customer'
        return (
          <div className="nest-name">
            <Avatar size={36} name={name} />
            <div style={{ minWidth: 0 }}>
              <strong style={{ display: 'block' }}>{name}</strong>
              {row.email_client && row.email_client !== name ? <small style={{ color: 'var(--nest-muted)' }}>{row.email_client}</small> : null}
            </div>
          </div>
        )
      },
    },
    { key: 'amount', label: 'Total', render: (v) => <strong style={{ fontWeight: 800, color: 'var(--nest-heading)' }}>${Number(v || 0).toFixed(2)}</strong> },
    { key: 'status', label: 'Status' },
  ]

  return (
    <VendorLayout title="Orders">
      <div className="nest-page-head">
        <div>
          <h2>Orders</h2>
          <p>Manage and track your customer orders</p>
        </div>
      </div>

      <FilterBar
        query={q}
        onQueryChange={setQ}
        onSearch={() => { setPage(1); load() }}
        searchPlaceholder="Search orders..."
        filters={[
          {
            key: 'status',
            label: 'Status',
            placeholder: 'All Statuses',
            options: [
              { label: 'Pending', value: 'PENDING' },
              { label: 'Underway', value: 'Underway' },
              { label: 'Complete', value: 'COMPLETE' },
              { label: 'Refunded', value: 'Refunded' },
            ],
          },
        ]}
        values={{ status: statusFilter }}
        onFilterChange={(k, v) => { if (k === 'status') { setStatusFilter(v); setPage(1) } }}
        onClear={() => { setQ(''); setStatusFilter(''); setPage(1) }}
        onRefresh={load}
      />

      <Card>
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          titleKey="id"
          onRowClick={(row) => nav(`/orders/${row.id}`)}
          actions={(row) => (
            <Button as={Link} to={`/orders/${row.id}`} size="sm" variant="edit" icon="fa-eye" />
          )}
          empty={
            <div className="nest-empty">
              <div className="nest-empty-icon"><i className="fas fa-clipboard-list" /></div>
              <h3>No orders found</h3>
              <p>Orders from your customers will appear here.</p>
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
    </VendorLayout>
  )
}
