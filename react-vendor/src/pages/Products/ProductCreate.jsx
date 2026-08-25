import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import VendorLayout from '../../layout/VendorLayout'
import { api, getToken, apiBase } from '../../services/api'
import { toast } from '../../components/ui/Toast'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import FormSection from '../../components/forms/FormSection'
import FormField from '../../components/forms/FormField'
import ImageUpload from '../../components/forms/ImageUpload'
import Select from '../../components/ui/Select'
import Input from '../../components/ui/Input'
import Checkbox from '../../components/ui/Checkbox'

const SIZE_OPTS = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL']
const PROMO_OPTS = [{ label: 'None', value: '' }, { label: 'New', value: 'New' }, { label: 'Hot', value: 'Hot' }]
const STATUS_OPTS = [{ label: 'Active', value: '1' }, { label: 'Inactive', value: '0' }]

export default function ProductCreate() {
  return <ProductForm mode="create" />
}
export function ProductEdit() {
  return <ProductForm mode="edit" />
}

function ProductForm({ mode }) {
  const { id } = useParams()
  const nav = useNavigate()
  const isEdit = mode === 'edit' || !!id

  const [supers, setSupers] = useState([])
  const [mains, setMains] = useState([])
  const [subs, setSubs] = useState([])
  const [minis, setMinis] = useState([])
  const [form, setForm] = useState({})
  const [sizes, setSizes] = useState({})
  const [productImage, setProductImage] = useState(null)
  const [addImage1, setAddImage1] = useState(null)
  const [addImage2, setAddImage2] = useState(null)
  const [digitalFile, setDigitalFile] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api('/vendor/categories/').then(setSupers).catch(() => {})
  }, [])

  useEffect(() => {
    if (isEdit && id) {
      setLoading(true)
      api(`/vendor/products/${id}/`)
        .then((p) => {
          setForm({
            product_name: p.product_name || p.name || '',
            PRDPrice: p.PRDPrice != null ? p.PRDPrice : (p.price || ''),
            PRDDiscountPrice: p.PRDDiscountPrice != null ? p.PRDDiscountPrice : (p.discount_price || ''),
            product_description: p.product_description || p.description || '',
            content: p.content || '',
            product_supercategory: p.product_supercategory || p.super_category || '',
            product_maincategory: p.product_maincategory || p.main_category || '',
            product_subcategory: p.product_subcategory || p.sub_category || '',
            product_minicategor: p.product_minicategor || p.mini_category || '',
            available: p.available || p.stock || 0,
            PRDSKU: p.PRDSKU || p.sku || '',
            PRDWeight: p.PRDWeight || p.weight || '',
            width: p.width || '',
            height: p.height || '',
            PRDtags: p.PRDtags || p.tags || '',
            promotional: p.promotional || '',
            PRDISactive: p.PRDISactive != null ? String(p.PRDISactive) : (p.is_active != null ? String(p.is_active ? 1 : 0) : '1'),
          })
          const sz = {}
          SIZE_OPTS.forEach((s) => { if (p[s]) sz[s] = true }); setSizes(sz)
          if (p.product_supercategory) loadMains(p.product_supercategory)
          if (p.product_maincategory) loadSubs(p.product_maincategory)
          if (p.product_subcategory) loadMinis(p.product_subcategory)
        })
        .finally(() => setLoading(false))
    }
  }, [isEdit, id])

  const loadMains = (sid) => {
    if (!sid) { setMains([]); setForm((f) => ({ ...f, product_maincategory: '', product_subcategory: '', product_minicategor: '' })); setSubs([]); setMinis([]); return }
    api(`/vendor/categories/?super=${sid}`).then(setMains).catch(() => {})
  }
  const loadSubs = (mid) => {
    if (!mid) { setSubs([]); setForm((f) => ({ ...f, product_subcategory: '', product_minicategor: '' })); setMinis([]); return }
    api(`/vendor/categories/?main=${mid}`).then(setSubs).catch(() => {})
  }
  const loadMinis = (uid) => {
    if (!uid) { setMinis([]); setForm((f) => ({ ...f, product_minicategor: '' })); return }
    api(`/vendor/categories/?sub=${uid}`).then(setMinis).catch(() => {})
  }

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => { if (v !== '' && v != null) fd.append(k, String(v)) })
    Object.entries(sizes).forEach(([k, v]) => { if (v) fd.append(k, k) })
    if (productImage) fd.append('product_image', productImage)
    if (addImage1) fd.append('additional_image_1', addImage1)
    if (addImage2) fd.append('additional_image_2', addImage2)
    if (digitalFile) fd.append('digital_file', digitalFile)

    try {
      const path = isEdit ? `/vendor/products/${id}/` : '/vendor/products/'
      const method = isEdit ? 'PUT' : 'POST'
      const res = await fetch(`${apiBase}${path}`, {
        method,
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      })
      if (!res.ok) {
        const txt = await res.text()
        throw new Error(txt || 'Failed to save product')
      }
      toast(isEdit ? 'Product updated' : 'Product created', 'success')
      nav('/products')
    } catch (err) {
      toast(err.message || 'Failed to save', 'error')
    }
  }

  return (
    <VendorLayout title={isEdit ? 'Edit Product' : 'Add Product'}>
      <div className="nest-page-head">
        <div>
          <h2>{isEdit ? 'Edit Product' : 'Add Product'}</h2>
          <p>{isEdit ? 'Update product details' : 'Create a new product listing'}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button as={Link} to="/products" variant="ghost" icon="fa-arrow-left">Back</Button>
        </div>
      </div>

      {loading ? <p>Loading product...</p> : (
        <form onSubmit={submit}>
          <div className="nest-form-grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 22 }}>
            <div>
              <FormSection title="Basic Information" description="Core product details that customers will see" accentTone="green">
                <FormField field={{ name: 'product_name', placeholder: 'Product title', required: true }} value={form.product_name} onChange={setField} label="Product Title" required />
                <div className="nest-form-grid">
                  <FormField field={{ name: 'PRDPrice', type: 'number', placeholder: '0.00' }} value={form.PRDPrice} onChange={setField} label="Price ($)" required />
                  <FormField field={{ name: 'PRDDiscountPrice', type: 'number', placeholder: '0.00' }} value={form.PRDDiscountPrice} onChange={setField} label="Discount Price ($)" />
                </div>
                <FormField field={{ name: 'product_description', type: 'textarea', placeholder: 'Short product summary' }} value={form.product_description} onChange={setField} label="Short Description" />
                <FormField field={{ name: 'content', type: 'textarea', rows: 6, placeholder: 'Full product description with details, specifications, etc.' }} value={form.content} onChange={setField} label="Full Description" />
              </FormSection>

              <FormSection title="Media" description="Product images and digital files" accentTone="purple">
                <ImageUpload label="Main Product Image" value={productImage || form.product_image} onChange={setProductImage} required hint="Primary image shown in listings" />
                <ImageUpload label="Additional Image 1" value={addImage1} onChange={setAddImage1} />
                <ImageUpload label="Additional Image 2" value={addImage2} onChange={setAddImage2} />
                <div className="form-group">
                  <label>Digital File (optional)</label>
                  <input type="file" className="form-control" onChange={(e) => setDigitalFile(e.target.files?.[0] || null)} />
                  <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-muted)' }}>Upload a downloadable file for digital products (ZIP, PDF, etc.)</div>
                </div>
              </FormSection>
            </div>

            <div>
              <FormSection title="Organization" description="Categorization and inventory" accentTone="blue">
                <div className="form-group">
                  <label>Super Category</label>
                  <select className="form-control" value={form.product_supercategory || ''} onChange={(e) => { setField('product_supercategory', e.target.value); loadMains(e.target.value) }}>
                    <option value="">— Select Super Category —</option>
                    {supers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Main Category</label>
                  <select className="form-control" value={form.product_maincategory || ''} onChange={(e) => { setField('product_maincategory', e.target.value); loadSubs(e.target.value) }}>
                    <option value="">— Select Main Category —</option>
                    {mains.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Sub Category</label>
                  <select className="form-control" value={form.product_subcategory || ''} onChange={(e) => { setField('product_subcategory', e.target.value); loadMinis(e.target.value) }}>
                    <option value="">— Select Sub Category —</option>
                    {subs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Mini Category</label>
                  <select className="form-control" value={form.product_minicategor || ''} onChange={(e) => setField('product_minicategor', e.target.value)}>
                    <option value="">— Select Mini Category —</option>
                    {minis.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="nest-form-grid">
                  <FormField field={{ name: 'available', type: 'number' }} value={form.available} onChange={setField} label="Stock Qty" />
                  <FormField field={{ name: 'PRDSKU' }} value={form.PRDSKU} onChange={setField} label="SKU" />
                </div>
                <div className="nest-form-grid">
                  <FormField field={{ name: 'PRDWeight', type: 'number' }} value={form.PRDWeight} onChange={setField} label="Weight (kg)" />
                </div>
                <div className="nest-form-grid">
                  <FormField field={{ name: 'width', type: 'number' }} value={form.width} onChange={setField} label="Width (cm)" />
                  <FormField field={{ name: 'height', type: 'number' }} value={form.height} onChange={setField} label="Height (cm)" />
                </div>
                <FormField field={{ name: 'PRDtags', placeholder: 'tag1, tag2, tag3' }} value={form.PRDtags} onChange={setField} label="Tags" help="Comma-separated tags" />
              </FormSection>

              <FormSection title="Attributes & Status" description="Sizes, promotion, and visibility" accentTone="orange">
                <div className="form-group">
                  <label>Sizes</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, padding: '10px 0' }}>
                    {SIZE_OPTS.map((s) => (
                      <Checkbox
                        key={s}
                        id={`sz-${s}`}
                        label={s}
                        checked={!!sizes[s]}
                        onChange={(v) => setSizes((sz) => ({ ...sz, [s]: v }))}
                      />
                    ))}
                  </div>
                </div>
                <Select label="Promotional" value={form.promotional || ''} onChange={(e) => setField('promotional', e.target.value)} options={PROMO_OPTS} placeholder="None" />
                <Select label="Status" value={form.PRDISactive || ''} onChange={(e) => setField('PRDISactive', e.target.value)} options={STATUS_OPTS} />
                <Button type="submit" variant="primary" icon="fa-check" style={{ width: '100%', marginTop: 8 }}>
                  {isEdit ? 'Update Product' : 'Save Product'}
                </Button>
              </FormSection>
            </div>
          </div>
        </form>
      )}
    </VendorLayout>
  )
}

export { ProductForm }
