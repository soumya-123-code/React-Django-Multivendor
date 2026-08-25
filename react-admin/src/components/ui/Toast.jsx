import { useEffect, useState } from 'react'

let nextId = 1
const listeners = new Set()
export function toast(message, type = 'info', duration = 3500) {
  const id = nextId++
  listeners.forEach((fn) => fn({ id, message, type, duration, action: 'add' }))
  if (duration > 0) {
    setTimeout(() => {
      listeners.forEach((fn) => fn({ id, action: 'remove' }))
    }, duration)
  }
  return id
}

const typeIcon = {
  success: 'fa-check-circle',
  error: 'fa-times-circle',
  warning: 'fa-exclamation-triangle',
  info: 'fa-info-circle',
}
const typeColor = {
  success: 'var(--nest-green)',
  error: 'var(--nest-danger)',
  warning: 'var(--nest-gold)',
  info: 'var(--nest-info)',
}

export function ToastContainer() {
  const [items, setItems] = useState([])
  useEffect(() => {
    const fn = ({ id, message, type, duration, action }) => {
      setItems((prev) => {
        if (action === 'remove') return prev.filter((x) => x.id !== id)
        return [...prev, { id, message, type, duration }]
      })
    }
    listeners.add(fn)
    return () => listeners.delete(fn)
  }, [])
  if (!items.length) return null
  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 200,
      display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 'calc(100vw - 40px)',
    }}>
      {items.map((it) => (
        <div key={it.id} style={{
          minWidth: 280, padding: '12px 16px', borderRadius: 12,
          background: '#fff', borderLeft: `4px solid ${typeColor[it.type] || '#94a3b8'}`,
          boxShadow: '0 12px 30px rgba(15,23,42,0.15), 0 2px 6px rgba(15,23,42,0.06)',
          display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 600, color: 'var(--nest-text)',
          animation: 'nest-toast-in .22s ease-out',
        }}>
          <i className={`fas ${typeIcon[it.type] || 'fa-info-circle'}`} style={{ color: typeColor[it.type] || '#94a3b8', fontSize: 16 }} />
          <span style={{ flex: 1 }}>{it.message}</span>
          <button
            type="button"
            style={{ border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--nest-muted)', padding: 4 }}
            onClick={() => listeners.forEach((fn) => fn({ id: it.id, action: 'remove' }))}
          >
            <i className="fas fa-times" />
          </button>
        </div>
      ))}
    </div>
  )
}

export default function Toast() { return <ToastContainer /> }
