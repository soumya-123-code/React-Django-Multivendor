import { useEffect } from 'react'

export default function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="nest-modal-backdrop" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.() }}>
      <div className="nest-modal" style={{
        maxWidth: size === 'sm' ? 420 : size === 'lg' ? 780 : size === 'xl' ? 980 : 560,
        width: 'calc(100vw - 32px)',
      }}>
        {title ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>{title}</h3>
            <button type="button" onClick={onClose} aria-label="Close"
              style={{
                width: 32, height: 32, border: 0, borderRadius: 8, cursor: 'pointer',
                background: 'transparent', color: 'var(--nest-muted)', fontSize: 14,
              }}
              onMouseOver={(e) => e.currentTarget.style.background = '#f4f6f8'}
              onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-times" />
            </button>
          </div>
        ) : null}
        {children}
        {footer ? <div className="nest-modal-actions" style={{ marginTop: 20 }}>{footer}</div> : null}
      </div>
    </div>
  )
}
