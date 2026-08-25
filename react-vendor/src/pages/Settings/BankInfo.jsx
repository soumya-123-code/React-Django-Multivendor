import { useEffect, useState } from 'react'
import VendorLayout from '../../layout/VendorLayout'
import { api } from '../../services/api'
import { toast } from '../../components/ui/Toast'
import FormSection from '../../components/forms/FormSection'
import FormField from '../../components/forms/FormField'
import Button from '../../components/ui/Button'

const FIELDS = [
  { name: 'bank_name', label: 'Bank Name', placeholder: 'e.g. Chase Bank', required: true, icon: 'fa-university' },
  { name: 'account_name', label: 'Account Holder Name', placeholder: 'Full name on account', required: true, icon: 'fa-user' },
  { name: 'account_number', label: 'Account Number', placeholder: 'Account number', required: true, icon: 'fa-hashtag' },
  { name: 'swift_code', label: 'SWIFT / BIC Code', placeholder: 'e.g. CHASUS33', icon: 'fa-code' },
  { name: 'country', label: 'Country', placeholder: 'Country where bank is located', icon: 'fa-globe' },
  { name: 'paypal_email', label: 'PayPal Email', type: 'email', placeholder: 'you@example.com', icon: 'fa-paypal' },
  { name: 'description', label: 'Additional Notes', type: 'textarea', placeholder: 'Any additional details...', rows: 3 },
]

export default function BankInfo() {
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setLoading(true)
    api('/vendor/bank/')
      .then((res) => setForm(res || {}))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api('/vendor/bank/', { method: 'PUT', body: JSON.stringify(form) })
      toast('Bank information saved', 'success')
    } catch (err) {
      toast(err.message || 'Failed to save', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <VendorLayout title="Bank Information">
      <div className="nest-page-head">
        <div>
          <h2>Bank Information</h2>
          <p>Configure your payout and banking details</p>
        </div>
      </div>

      {loading ? <p>Loading...</p> : (
        <form onSubmit={save}>
          <FormSection
            title="Bank Details"
            description="This information is used for processing payouts to your bank account"
            accentTone="green"
            columns={2}
            footer={
              <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                <Button type="submit" variant="primary" icon="fa-save" loading={saving}>Save Changes</Button>
              </div>
            }
          >
            {FIELDS.map((f) => (
              <FormField
                key={f.name}
                field={f}
                value={form[f.name] || ''}
                onChange={setField}
              />
            ))}
          </FormSection>
        </form>
      )}
    </VendorLayout>
  )
}
