import { useState } from 'react'

export default function Tabs({ tabs = [], defaultIndex = 0, onChange }) {
  const [active, setActive] = useState(defaultIndex)
  const set = (i) => { setActive(i); onChange?.(i, tabs[i]) }
  const current = tabs[active]
  return (
    <div className="nest-tabs" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{
        display: 'flex', gap: 4,
        padding: 4, background: '#f4f6f8', borderRadius: 10,
        borderBottom: 0, overflowX: 'auto',
      }} role="tablist">
        {tabs.map((t, i) => {
          const isActive = i === active
          return (
            <button
              key={t.key || t.label || i}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => set(i)}
              style={{
                border: 0, cursor: 'pointer', padding: '8px 16px', borderRadius: 8,
                background: isActive ? '#fff' : 'transparent',
                color: isActive ? 'var(--nest-green)' : 'var(--nest-muted)',
                fontWeight: 700, fontSize: 13,
                boxShadow: isActive ? '0 1px 3px rgba(15, 23, 42, 0.08)' : 'none',
                whiteSpace: 'nowrap',
              }}
            >
              {t.icon ? <i className={`fas ${t.icon}`} style={{ marginRight: 8 }} /> : null}
              {t.label}
            </button>
          )
        })}
      </div>
      <div role="tabpanel">{current?.content}</div>
    </div>
  )
}
