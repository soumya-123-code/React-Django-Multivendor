import { useMemo, useState } from 'react'
import Input from '../ui/Input'

function isChosen(arr, id) { return (arr || []).includes(id) }

export default function MultiSelect({
  options = [],
  value = [],
  onChange,
  label,
  placeholder = 'Search…',
  valueKey = 'id',
  labelKey = 'name',
  id,
  error,
}) {
  const [q, setQ] = useState('')
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return options
    return options.filter((o) => String(o?.[labelKey] ?? o ?? '').toLowerCase().includes(s))
  }, [q, options, labelKey])

  const toggle = (itemId) => {
    if (isChosen(value, itemId)) onChange?.(value.filter((x) => x !== itemId))
    else onChange?.([...value, itemId])
  }

  const chips = options.filter((o) => isChosen(value, o[valueKey]))

  return (
    <div className="form-group">
      {label ? <label htmlFor={id}>{label}</label> : null}
      <div style={{
        border: '1.5px solid var(--nest-border-light)',
        borderRadius: 10, padding: 10, background: '#fff',
        outline: 'none',
      }}>
        {chips.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {chips.map((o) => (
              <span key={o[valueKey]} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '4px 8px 4px 10px',
                background: 'rgba(59,183,126,0.12)',
                color: '#1b7a4e',
                borderRadius: 999,
                fontSize: 12, fontWeight: 700,
              }}>
                {String(o?.[labelKey] ?? o ?? '')}
                <button
                  type="button"
                  onClick={() => toggle(o[valueKey])}
                  title="Remove"
                  style={{ width: 16, height: 16, borderRadius: 999, border: 0, cursor: 'pointer',
                    background: 'rgba(27,122,78,0.15)', color: '#1b7a4e', fontSize: 9, padding: 0,
                  }}
                ><i className="fas fa-times" /></button>
              </span>
            ))}
          </div>
        ) : null}
        <Input value={q} onChange={(e) => setQ(e.target.value)} icon="fa-search" placeholder={placeholder} wrapperClassName="" style={{ marginBottom: 10 }} />
        <div style={{
          maxHeight: 220, overflowY: 'auto',
          border: '1px solid var(--nest-border-light)', borderRadius: 8,
          background: '#fafbfc',
        }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '14px', color: 'var(--nest-muted)', fontSize: 12, textAlign: 'center' }}>No options</div>
          ) : filtered.map((o) => {
            const v = o?.[valueKey] ?? o
            const chosen = isChosen(value, v)
            const display = String(o?.[labelKey] ?? o ?? '')
            return (
              <label key={v} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', cursor: 'pointer',
                borderBottom: '1px solid #eef1f4',
                fontSize: 13, color: 'var(--nest-text)', fontWeight: 600,
                background: chosen ? 'rgba(59,183,126,0.06)' : 'transparent',
              }}>
                <input
                  type="checkbox"
                  checked={chosen}
                  onChange={() => toggle(v)}
                  style={{ accentColor: 'var(--nest-green)' }}
                />
                <span style={{ flex: 1 }}>{display}</span>
                {chosen ? <i className="fas fa-check" style={{ color: 'var(--nest-green)' }} /> : null}
              </label>
            )
          })}
        </div>
      </div>
      {error ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-danger)', fontWeight: 700 }}>{error}</div> : null}
    </div>
  )
}
