import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, API_SLUG, LABELS } from '../api'
import { FALLBACK_FIELDS, guessType } from '../fields'
import Shell from '../components/Shell'
import { ConfirmModal, prettyLabel } from '../ui'

export default function ResourceForm({ overrideSlug }) {
  const { slug: routeSlug, id } = useParams()
  const slug = overrideSlug || routeSlug
  const nav = useNavigate()
  const apiSlug = API_SLUG[slug] || slug
  const isNew = !id || id === 'new'
  const [item, setItem] = useState({})
  const [fields, setFields] = useState([])
  const [files, setFiles] = useState({})
  const [filePreview, setFilePreview] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const label = LABELS[`/r/${slug}`] || prettyLabel(slug)
  const singular = label.replace(/s$/, '')

  useEffect(() => {
    setError('')
    setFiles({})
    setFilePreview({})
    api(`/admin/schema/${apiSlug}/`).then((d) => setFields(d.fields || [])).catch(() => {
      setFields((FALLBACK_FIELDS[slug] || []).map((name) => ({ name, label: prettyLabel(name), type: guessType(name), required: false })))
    })
    if (!isNew) api(`/admin/${apiSlug}/${id}/`).then(setItem).catch((e) => setError(e.message))
    else setItem({})
  }, [slug, id])

  const fieldList = fields.length
    ? fields
    : (FALLBACK_FIELDS[slug] || Object.keys(item).filter((k) => k !== 'id')).map((name) => ({ name, label: prettyLabel(name), type: guessType(name) }))

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const method = isNew ? 'POST' : 'PUT'
      const path = isNew ? `/admin/${apiSlug}/` : `/admin/${apiSlug}/${id}/`
      const hasFile = Object.values(files).some(Boolean)
      if (hasFile) {
        const fd = new FormData()
        fieldList.forEach((f) => {
          const name = f.name || f
          if (files[name]) fd.append(name, files[name])
          else if (item[name] !== undefined && item[name] !== null && typeof item[name] !== 'object') {
            if (name === 'password' && !item[name]) return
            if (f.type === 'file') return
            fd.append(name, typeof item[name] === 'boolean' ? (item[name] ? 'true' : 'false') : item[name])
          }
        })
        await api(path, { method, body: fd })
      } else {
        const body = { ...item }
        fieldList.forEach((f) => {
          const name = f.name || f
          if (f.type === 'file') delete body[name]
          if (name === 'password' && !body[name]) delete body[name]
        })
        await api(path, { method, body: JSON.stringify(body) })
      }
      nav(`/r/${slug}`)
    } catch (ex) {
      setError(ex.message)
    } finally {
      setSaving(false)
    }
  }

  const del = async () => {
    await api(`/admin/${apiSlug}/${id}/`, { method: 'DELETE' })
    nav(`/r/${slug}`)
  }

  const handleFileChange = (name, file) => {
    const next = { ...files, [name]: file }
    if (!file) {
      delete next[name]
      setFiles(next)
      setFilePreview((p) => ({ ...p, [name]: null }))
      return
    }
    setFiles(next)
    if (file.type?.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => setFilePreview((p) => ({ ...p, [name]: e.target.result }))
      reader.readAsDataURL(file)
    } else {
      setFilePreview((p) => ({ ...p, [name]: null }))
    }
  }

  const title = `${isNew ? 'New' : 'Edit'} ${singular}`
  const wide = (type, name) =>
    type === 'textarea' || ['content', 'description', 'product_description', 'message', 'body', 'bio', 'comment', 'full_description'].includes(name)

  const firstCol = []
  const secondCol = []
  const fullWidth = []
  let toggle = false
  fieldList.forEach((f) => {
    const name = f.name || f
    const type = f.type || guessType(name)
    if (wide(type, name) || type === 'checkbox') {
      fullWidth.push(f)
    } else if (type === 'file') {
      fullWidth.push(f)
    } else {
      if (toggle) secondCol.push(f)
      else firstCol.push(f)
      toggle = !toggle
    }
  })

  return (
    <Shell title={title}>
      <div className="nest-page-head">
        <div>
          <h2>{title}</h2>
          <p>{isNew ? `Fill in the details below to create a new ${singular.toLowerCase()}.` : `Edit the details of ${singular.toLowerCase()} #${id}.`}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="nest-btn nest-btn-ghost" to={`/r/${slug}`}>
            <i className="fas fa-arrow-left" /> Back to List
          </Link>
        </div>
      </div>

      {error ? (
        <div className="nest-alert nest-alert-danger">
          <span>
            <i className="fas fa-exclamation-circle" style={{ marginRight: 8 }} />
            <strong>Error:</strong> {error}
          </span>
          <button type="button" className="nest-btn nest-btn-default" onClick={() => setError('')} aria-label="Close">
            <i className="fas fa-times" />
          </button>
        </div>
      ) : null}

      <form onSubmit={save}>
        <div className="nest-card" style={{ border: '1px solid var(--nest-border-light)' }}>
          <div className="nest-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 4, height: 22, borderRadius: 3, background: 'linear-gradient(180deg, var(--nest-green) 0%, var(--nest-green-dark) 100%)' }} />
              <h3 style={{ margin: 0 }}>{isNew ? `${singular} Information` : `Update ${singular}`}</h3>
            </div>
            <div style={{ fontSize: 12, color: 'var(--nest-muted)', fontWeight: 600 }}>
              <span style={{ color: 'var(--nest-danger)' }}>*</span> Required fields
            </div>
          </div>
          <div className="nest-card-body">
            <div className="nest-form-grid">
              {firstCol.map((f) => (
                <FieldInput key={f.name || f} f={f} item={item} setItem={setItem} files={files} filePreview={filePreview} onFile={handleFileChange} />
              ))}
              {secondCol.map((f) => (
                <FieldInput key={f.name || f} f={f} item={item} setItem={setItem} files={files} filePreview={filePreview} onFile={handleFileChange} />
              ))}
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--nest-border-light), transparent)', margin: '8px 0 18px' }} />
              </div>
              {fullWidth.map((f) => (
                <div key={f.name || f} style={{ gridColumn: '1 / -1' }}>
                  <FieldInput f={f} item={item} setItem={setItem} files={files} filePreview={filePreview} onFile={handleFileChange} full />
                </div>
              ))}
            </div>
          </div>
          <div style={{
            padding: '18px 22px',
            background: 'linear-gradient(180deg, #fafbfc 0%, #f6f8fa 100%)',
            borderTop: '1px solid var(--nest-border-light)',
            display: 'flex',
            gap: 10,
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
          }}>
            <Link className="nest-btn nest-btn-ghost" to={`/r/${slug}`}>
              <i className="fas fa-times" /> Cancel
            </Link>
            {!isNew ? (
              <button className="nest-btn nest-btn-danger" type="button" onClick={() => setConfirmDelete(true)}>
                <i className="fas fa-trash" /> Delete {singular}
              </button>
            ) : null}
            <button className="nest-btn nest-btn-primary" type="submit" disabled={saving}>
              <i className={`fas ${saving ? 'fa-spinner fa-spin' : 'fa-save'}`} />
              {saving ? ' Saving…' : isNew ? ` Create ${singular}` : ' Save Changes'}
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        open={confirmDelete}
        title={`Delete this ${singular.toLowerCase()}?`}
        message={`Are you sure you want to permanently delete this ${singular.toLowerCase()}? This action cannot be undone.`}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={del}
      />
    </Shell>
  )
}

function FieldInput({ f, item, setItem, files, filePreview, onFile, full }) {
  const name = f.name || f
  const type = f.type || guessType(name)
  const fieldLabel = f.label || prettyLabel(name)
  const required = !!f.required

  const wrapStyle = full ? { gridColumn: '1 / -1' } : {}

  if (type === 'checkbox') {
    return (
      <div className="form-group" style={{ ...wrapStyle, display: 'flex', alignItems: 'flex-start', gap: 12, padding: '6px 0' }}>
        <label className="nest-checkbox-wrap" style={{ alignItems: 'flex-start' }}>
          <input
            type="checkbox"
            checked={!!item[name]}
            onChange={(e) => setItem({ ...item, [name]: e.target.checked })}
            style={{ marginTop: 2 }}
          />
          <span>
            <span style={{ fontSize: 14 }}>{fieldLabel}</span>
            {required && <span style={{ color: 'var(--nest-danger)', marginLeft: 4 }}>*</span>}
          </span>
        </label>
      </div>
    )
  }

  if (type === 'textarea') {
    return (
      <div className="form-group" style={wrapStyle}>
        <label>
          {fieldLabel}
          {required && <span style={{ color: 'var(--nest-danger)', marginLeft: 4 }}>*</span>}
        </label>
        <textarea
          className="form-control"
          rows={full ? 6 : 4}
          value={item[name] ?? ''}
          onChange={(e) => setItem({ ...item, [name]: e.target.value })}
          placeholder={`Enter ${fieldLabel.toLowerCase()}...`}
        />
      </div>
    )
  }

  if (type === 'select' && f.choices?.length) {
    return (
      <div className="form-group" style={wrapStyle}>
        <label>
          {fieldLabel}
          {required && <span style={{ color: 'var(--nest-danger)', marginLeft: 4 }}>*</span>}
        </label>
        <select
          className="form-control"
          value={item[name] ?? ''}
          onChange={(e) => setItem({ ...item, [name]: e.target.value })}
        >
          <option value="">— Select {fieldLabel} —</option>
          {f.choices.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>
    )
  }

  if (type === 'file') {
    const current = typeof item[name] === 'string' ? item[name] : ''
    const preview = filePreview[name]
    const showImg = preview ?? (current && current.match(/\.(png|jpe?g|gif|webp|svg)(\?|$)/i) ? current : '')
    return (
      <div className="form-group" style={wrapStyle}>
        <label>
          {fieldLabel}
          {required && <span style={{ color: 'var(--nest-danger)', marginLeft: 4 }}>*</span>}
        </label>
        {showImg && (
          <div style={{
            margin: '0 0 12px',
            padding: 10,
            background: '#fafbfc',
            border: '1px solid var(--nest-border-light)',
            borderRadius: 10,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
          }}>
            <img src={showImg} alt="" style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--nest-border-light)' }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--nest-heading)' }}>Current {fieldLabel.toLowerCase()}</div>
              {files[name] && (
                <div style={{ fontSize: 12, color: 'var(--nest-green)', marginTop: 2 }}>
                  <i className="fas fa-check-circle" /> Replacing with: <strong>{files[name].name}</strong>
                </div>
              )}
            </div>
          </div>
        )}
        {current && !showImg && (
          <div style={{ marginBottom: 10, fontSize: 13, color: 'var(--nest-text)', fontWeight: 600 }}>
            <i className="fas fa-file" style={{ color: 'var(--nest-info)', marginRight: 6 }} />
            Current: {current}
          </div>
        )}
        <input
          className="form-control"
          type="file"
          onChange={(e) => onFile(name, e.target.files[0])}
          style={{ padding: 10 }}
        />
      </div>
    )
  }

  return (
    <div className="form-group" style={wrapStyle}>
      <label>
        {fieldLabel}
        {required && <span style={{ color: 'var(--nest-danger)', marginLeft: 4 }}>*</span>}
      </label>
      <input
        className="form-control"
        type={type}
        value={item[name] == null ? '' : String(item[name])}
        onChange={(e) => setItem({ ...item, [name]: e.target.value })}
        placeholder={`Enter ${fieldLabel.toLowerCase()}`}
      />
    </div>
  )
}
