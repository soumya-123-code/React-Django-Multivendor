import { useEffect, useState } from 'react'

function prettySize(bytes) {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function ImageUpload({
  value,
  onChange,
  label = 'Image',
  required,
  hint,
  accept = 'image/*',
  placeholder,
}) {
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  useEffect(() => { setPreview(null); setFile(null) }, [value])

  const update = (f) => {
    setFile(f || null)
    if (!f) { setPreview(null); onChange?.(null); return }
    onChange?.(f)
    if (typeof f === 'object' && f instanceof File && f.type.startsWith('image/')) {
      const r = new FileReader()
      r.onload = (e) => setPreview(String(e.target.result || ''))
      r.readAsDataURL(f)
    }
  }

  const existing = typeof value === 'string' ? value : null
  const asterisk = required ? <span style={{ color: 'var(--nest-danger)', marginLeft: 3 }}>*</span> : null

  return (
    <div className="form-group">
      {label ? <label>{label}{asterisk}</label> : null}
      <div style={{
        display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap',
        padding: 14, background: '#fafbfc',
        borderRadius: 12, border: '1.5px dashed #cbd5e1',
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: 10, overflow: 'hidden',
          border: '1px solid var(--nest-border-light)',
          background: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, color: 'var(--nest-muted)', flexShrink: 0,
        }}>
          {preview || existing ? (
            <img
              src={preview || existing}
              alt="preview"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.currentTarget.style.display = 'none' }}
            />
          ) : (
            <i className="fas fa-image" />
          )}
        </div>
        <div style={{ minWidth: 0, flex: '1 1 220px' }}>
          {existing ? (
            <div style={{ fontSize: 12, color: 'var(--nest-muted)', marginBottom: 6 }}>
              <span style={{ color: 'var(--nest-text)', fontWeight: 700 }}>Current:</span> {existing.length > 40 ? existing.slice(0, 40) + '\u2026' : existing}
            </div>
          ) : null}
          {file ? (
            <div style={{ fontSize: 12, color: file ? 'var(--nest-green)' : 'var(--nest-muted)', marginBottom: 6, fontWeight: 600 }}>
              {existing ? 'Replacing with ' : ''}<strong>{file.name}</strong> {prettySize(file.size)}
            </div>
          ) : null}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '8px 14px', borderRadius: 10,
              background: 'linear-gradient(180deg, var(--nest-green) 0%, var(--nest-green-dark) 100%)',
              color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(59,183,126,0.35)',
            }}>
              <i className="fas fa-cloud-upload-alt" />
              {file || existing ? 'Replace file' : (placeholder || 'Upload image')}
              <input type="file" accept={accept} style={{ display: 'none' }}
                onChange={(e) => update(e.target.files?.[0] || null)}
              />
            </label>
            {(existing || file) ? (
              <button
                type="button"
                onClick={() => update(null)}
                className="nest-btn nest-btn-ghost"
                style={{ padding: '8px 14px', fontSize: 13 }}
              >
                <i className="fas fa-trash" /> Clear
              </button>
            ) : null}
          </div>
        </div>
      </div>
      {hint ? <div style={{ marginTop: 8, fontSize: 12, color: 'var(--nest-muted)' }}>{hint}</div> : null}
    </div>
  )
}
