export default function Switch({ id, label, checked, onChange, disabled }) {
  return (
    <label className="nest-switch-wrap" htmlFor={id} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, cursor: disabled ? 'not-allowed' : 'pointer', userSelect: 'none' }}>
      <div style={{ position: 'relative', width: 44, height: 24 }}>
        <input
          id={id}
          type="checkbox"
          style={{ position: 'absolute', inset: 0, opacity: 0, zIndex: 2, cursor: disabled ? 'not-allowed' : 'pointer', margin: 0 }}
          checked={!!checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked, e)}
        />
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 999,
          background: checked ? 'var(--nest-green)' : '#d4d9df',
          transition: 'background .2s', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.08)',
        }} />
        <div style={{
          position: 'absolute', top: 3, left: checked ? 23 : 3,
          width: 18, height: 18, borderRadius: 999, background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          transition: 'left .2s ease',
        }} />
      </div>
      {label ? <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--nest-text)' }}>{label}</span> : null}
    </label>
  )
}
