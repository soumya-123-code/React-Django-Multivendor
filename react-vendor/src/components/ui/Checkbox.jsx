import { forwardRef } from 'react'

const Checkbox = forwardRef(function Checkbox({ id, label, description, className = '', checked, onChange, ...rest }, ref) {
  return (
    <div className={`nest-checkbox-wrap ${className}`}>
      <input
        ref={ref}
        id={id}
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange?.(e.target.checked, e)}
        {...rest}
      />
      <div>
        {label ? <label htmlFor={id} style={{ display: 'inline-block', margin: 0, cursor: 'pointer' }}>{label}</label> : null}
        {description ? <div style={{ marginTop: 4, fontSize: 12, color: 'var(--nest-muted)' }}>{description}</div> : null}
      </div>
    </div>
  )
})

export default Checkbox
