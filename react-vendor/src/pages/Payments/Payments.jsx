import { useEffect, useState } from 'react'
import VendorLayout from '../../layout/VendorLayout'
import { api } from '../../services/api'
import { toast } from '../../components/ui/Toast'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import FormSection from '../../components/forms/FormSection'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import DataTable from '../../components/table/DataTable'

const METHOD_OPTS = [{ label: 'Bank Transfer', value: 'Bank' }, { label: 'PayPal', value: 'Paypal' }]

export default function Payments() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('Bank')

  const load = () => {
    setLoading(true)
    api('/vendor/payments/')
      .then((res) => setData(Array.isArray(res) ? res : (res?.results || res?.payments || [])))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const requestPay = async (e) => {
    e.preventDefault()
    if (!amount || Number(amount) <= 0) {
      toast('Please enter a valid amount', 'warning')
      return
    }
    try {
      await api('/vendor/payments/', { method: 'POST', body: JSON.stringify({ request_amount: amount, method }) })
      toast('Payout request submitted', 'success')
      setAmount('')
      load()
    } catch (err) {
      toast(err.message || 'Failed to request payout', 'error')
    }
  }

  const rows = data
  const columns = [
    { key: 'id', label: 'Request #', render: (v) => <span className="nest-cell-title">#REQ-{String(v).padStart(4, '0')}</span> },
    { key: 'request_amount', label: 'Amount', render: (v) => <strong style={{ fontWeight: 800, color: 'var(--nest-green)' }}>${Number(v || 0).toFixed(2)}</strong> },
    { key: 'method', label: 'Method', render: (v) => <span style={{ fontWeight: 600 }}>{v || 'Bank'}</span> },
    { key: 'status', label: 'Status' },
    { key: 'created_at', label: 'Requested', render: (v) => v ? new Date(v).toLocaleDateString() : '\u2014' },
  ]

  const totalBalance = rows.reduce((s, r) => s + (r.status === 'PAID' || r.status === 'paid' || r.status === 'Complete' ? Number(r.request_amount || 0) : 0), 0)
  const pendingTotal = rows.reduce((s, r) => s + (r.status !== 'PAID' && r.status !== 'paid' && r.status !== 'Complete' ? Number(r.request_amount || 0) : 0), 0)

  return (
    <VendorLayout title="Payments">
      <div className="nest-page-head">
        <div>
          <h2>Payments</h2>
          <p>Manage payouts and payment requests</p>
        </div>
      </div>

      <div className="nest-kpi-grid">
        <div className="nest-kpi green">
          <span className="nest-kpi-icon green"><i className="fas fa-sack-dollar" /></span>
          <div><label>Total Paid</label><strong>${totalBalance.toFixed(2)}</strong></div>
        </div>
        <div className="nest-kpi orange">
          <span className="nest-kpi-icon orange"><i className="fas fa-clock" /></span>
          <div><label>Pending</label><strong>${pendingTotal.toFixed(2)}</strong></div>
        </div>
        <div className="nest-kpi blue">
          <span className="nest-kpi-icon blue"><i className="fas fa-file-invoice" /></span>
          <div><label>Total Requests</label><strong>{rows.length}</strong></div>
        </div>
      </div>

      <FormSection title="Request Payout" description="Withdraw your available funds to your chosen payment method" accentTone="green" columns={3}>
        <Input
          label="Request Amount ($)"
          type="number"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          icon="fa-dollar-sign"
          required
        />
        <Select
          label="Payment Method"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          options={METHOD_OPTS}
        />
        <div style={{ alignSelf: 'end' }}>
          <Button type="submit" onClick={requestPay} icon="fa-paper-plane" style={{ width: '100%' }}>Request Payment</Button>
        </div>
      </FormSection>

      <Card>
        <Card.Head title="Payment History" subtitle={`${rows.length} request${rows.length !== 1 ? 's' : ''}`} tone="blue" />
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          titleKey="id"
          empty={
            <div className="nest-empty">
              <div className="nest-empty-icon"><i className="fas fa-credit-card" /></div>
              <h3>No payment requests yet</h3>
              <p>Submit your first payout request above.</p>
            </div>
          }
        />
      </Card>
    </VendorLayout>
  )
}
