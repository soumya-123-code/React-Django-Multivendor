import { forwardRef, useState } from 'react'

const RichTextEditor = forwardRef(function RTE({
  label,
  required,
  value = '',
  onChange,
  placeholder,
  minHeight = 200,
  error,
  hint,
  id,
}, ref) {
  const asterisk = required ? <span style={{ color: 'var(--nest-danger)', marginLeft: 3 }}>*</span> : null
  const toolbar = [
    ['bold', 'fa-bold', 'Bold', 'strong'],
    ['italic', 'fa-italic', 'Italic', 'em'],
    ['underline', 'fa-underline', 'Underline', 'u'],
    ['strike', 'fa-strikethrough', 'Strikethrough', 's'],
    null,
    ['h1', 'fa-heading', 'H1', 'h1'],
    ['h2', 'fa-heading', 'H2', 'h2'],
    ['p', 'fa-paragraph', 'Paragraph', 'p'],
    null,
    ['ul', 'fa-list-ul', 'Bulleted list', 'ul'],
    ['ol', 'fa-list-ol', 'Numbered list', 'ol'],
    null,
    ['link', 'fa-link', 'Add link'],
    ['unlink', 'fa-unlink', 'Remove link'],
    null,
    ['left', 'fa-align-left', 'Align left'],
    ['center', 'fa-align-center', 'Align center'],
    ['right', 'fa-align-right', 'Align right'],
    null,
    ['clear', 'fa-eraser', 'Clear formatting'],
  ]
  const exec = (cmd, arg = null) => {
    document.execCommand(cmd, false, arg)
    const el = document.getElementById(id || 'rte-area')
    onChange?.(el?.innerHTML ?? '')
  }
  const [focused, setFocused] = useState(false)
  return (
    <div className="form-group">
      {label ? <label htmlFor={id || 'rte-area'}>{label}{asterisk}</label> : null}
      <div style={{
        border: `1.5px solid ${focused ? 'var(--nest-green)' : 'var(--nest-border-light)'}`,
        borderRadius: 10, overflow: 'hidden',
        boxShadow: focused ? '0 0 0 4px rgba(59,183,126,0.12)' : 'none',
        transition: 'all .18s ease',
      }}>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 2,
          padding: '6px 8px',
          background: '#f8fafc',
          borderBottom: '1px solid var(--nest-border-light)',
        }}>
          {toolbar.map((it, i) => it === null
            ? <span key={`s${i}`} style={{ width: 1, margin: '4px 4px', background: '#dde3ea' }} />
            : (
              <button
                key={it[0]}
                type="button"
                title={it[2]}
                onMouseDown={(e) => { e.preventDefault(); if (it[0] === 'link') { const u = prompt('Enter URL'); if (u) exec('createLink', u) } else if (it[0] === 'clear') exec('removeFormat'); else exec(it[0]) }}
                style={{
                  width: 30, height: 28, borderRadius: 6, border: 0, cursor: 'pointer',
                  background: 'transparent', color: 'var(--nest-text)', fontSize: 13,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(59,183,126,0.1)'; e.currentTarget.style.color = 'var(--nest-green)' }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--nest-text)' }}
              >
                <i className={`fas ${it[1]}`} />
              </button>
            )
          )}
        </div>
        <div
          id={id || 'rte-area'}
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onInput={(e) => onChange?.(e.currentTarget.innerHTML)}
          style={{
            minHeight, padding: 14, outline: 'none',
            lineHeight: 1.6, fontSize: 14, color: 'var(--nest-text)', background: '#fff',
          }}
          dangerouslySetInnerHTML={{ __html: value || (placeholder ? `<p style="color:#94a3b8;margin:0">${placeholder}</p>` : '') }}
        />
      </div>
      {error ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-danger)', fontWeight: 700 }}>{error}</div> : null}
      {hint ? <div style={{ marginTop: 8, fontSize: 12, color: 'var(--nest-muted)' }}>{hint}</div> : null}
    </div>
  )
})

export default RichTextEditor
