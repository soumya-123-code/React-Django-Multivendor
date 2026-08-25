import { useEffect } from 'react'

export default function Drawer({ open, onClose, title, children, position = 'right', width = 380 }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  const style = {
    position: 'fixed', top: 0, bottom: 0, width, maxWidth: '92vw',
    background: '#fff', zIndex: 70, display: 'flex', flexDirection: 'column',
    boxShadow: position === 'right' ? '-10px 0 30px rgba(15,23,42,0.15)' : '10px 0 30px rgba(15,23,42,0.15)',
  }
  if (position === 'right') { style.right = 0 } else { style.left = 0 }
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60 }}>
      <div
        className="nest-backdrop"
        style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />
      <aside style={style}>
        <div style={{
          padding: '18px 22px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid var(--nest-border-light)',
        }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close"
            style={{ width: 32, height: 32, border: 0, borderRadius: 8, cursor: 'pointer', background: 'transparent', color: 'var(--nest-muted)' }}
          >
            <i className="fas fa-times" />
          </button>
        </div>
        <div style={{ padding: 22, overflowY: 'auto', flex: 1 }}>{children}</div>
      </aside>
    </div>
  )
}
