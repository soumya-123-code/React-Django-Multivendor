export default function Avatar({ src, name, initial, size = 40, color, className = '' }) {
  const ch = initial || String(name || '?').trim().charAt(0).toUpperCase()
  const bg = color || `hsl(${(ch.charCodeAt(0) * 37) % 360}, 60%, 55%)`
  if (src) {
    return (
      <img
        src={src}
        alt={name || 'avatar'}
        className={`nest-avatar ${className}`}
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }}
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />
    )
  }
  return (
    <span
      className={`nest-avatar ${className}`}
      style={{
        width: size, height: size, borderRadius: '50%',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: bg, color: '#fff', fontWeight: 700, fontSize: size * 0.4,
        textTransform: 'uppercase', userSelect: 'none',
      }}
    >
      {ch}
    </span>
  )
}
