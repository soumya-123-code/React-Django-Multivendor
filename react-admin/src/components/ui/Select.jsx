import { forwardRef } from 'react'

const Select = forwardRef(function Select({ id, label, hint, error, options = [], placeholder, className = '', wrapperClassName = '', value, ...rest }, ref) {
  const cls = ['form-control', error ? 'has-error' : '', className].filter(Boolean).join(' ')
  return (
    <div className={`form-group ${wrapperClassName}`}>
      {label ? <label htmlFor={id}>{label}</label> : null}
      <select ref={ref} id={id} className={cls} value={value ?? ''} {...rest}>
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((opt) => {
          if (typeof opt === 'object' && opt !== null) {
            const v = opt.value ?? opt.id ?? opt.name
            const l = opt.label ?? opt.name ?? String(v)
            return <option key={v} value={v}>{l}</option>
          }
          return <option key={opt} value={opt}>{opt}</option>
        })}
      </select>
      {error ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-danger)', fontWeight: 700 }}>{error}</div> : null}
      {hint ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-muted)' }}>{hint}</div> : null}
    </div>
  )
})

export default Select
