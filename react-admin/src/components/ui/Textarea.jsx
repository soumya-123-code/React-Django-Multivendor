import { forwardRef } from 'react'

const Textarea = forwardRef(function Textarea({ id, label, hint, error, rows = 4, className = '', wrapperClassName = '', ...rest }, ref) {
  const cls = ['form-control', error ? 'has-error' : '', className].filter(Boolean).join(' ')
  return (
    <div className={`form-group ${wrapperClassName}`}>
      {label ? <label htmlFor={id}>{label}</label> : null}
      <textarea ref={ref} id={id} rows={rows} className={cls} {...rest} />
      {error ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-danger)', fontWeight: 700 }}>{error}</div> : null}
      {hint ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-muted)' }}>{hint}</div> : null}
    </div>
  )
})

export default Textarea
