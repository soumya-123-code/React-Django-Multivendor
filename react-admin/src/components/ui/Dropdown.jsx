import { useEffect, useRef, useState } from 'react'

export default function Dropdown({ trigger, items, align = 'right', className = '' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])
  return (
    <div ref={ref} className={`nest-dropdown ${className}`} style={{ position: 'relative', display: 'inline-block' }}>
      <div onClick={() => setOpen((v) => !v)} style={{ display: 'inline-block', cursor: 'pointer' }}>{trigger}</div>
      {open ? (
        <div style={{
          position: 'absolute', [align]: 0, top: '100%', marginTop: 8,
          minWidth: 200, zIndex: 40,
          background: '#fff', borderRadius: 12, padding: 6,
          boxShadow: '0 12px 30px rgba(15, 23, 42, 0.12), 0 2px 6px rgba(15,23,42,0.06)',
          border: '1px solid var(--nest-border-light)',
        }}>
          {items.map((it, i) => {
            if (it === 'divider') return <hr key={i} style={{ margin: '6px 0', border: 0, borderTop: '1px solid var(--nest-border-light)' }} />
            const { label, icon, onClick, danger } = it
            return (
              <button
                key={i}
                type="button"
                onClick={() => { setOpen(false); onClick?.() }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '9px 12px',
                  borderRadius: 8, border: 0,
                  background: 'transparent', cursor: 'pointer',
                  color: danger ? 'var(--nest-danger)' : 'var(--nest-text)',
                  fontSize: 13, fontWeight: 600, textAlign: 'left',
                }}
                onMouseOver={(e) => e.currentTarget.style.background = danger ? 'rgba(229, 62, 62, 0.08)' : '#f4f6f8'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
              >
                {icon ? <i className={`fas ${icon}`} style={{ width: 16, opacity: 0.85 }} /> : null}
                {label}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
