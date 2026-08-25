export default function Checkbox({ id, label, checked, onChange, disabled, className = '', description }) {
  return (
    <label className={`nest-checkbox-wrap ${className}`} htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={!!checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked, e)}
      />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span>{label}</span>
        {description ? <small style={{ color: 'var(--nest-muted)', fontWeight: 500, marginTop: 2 }}>{description}</small> : null}
      </div>
    </label>
  )
}
