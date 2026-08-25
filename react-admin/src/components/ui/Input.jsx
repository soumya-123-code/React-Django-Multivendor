import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  { id, label, hint, error, icon, iconPosition = 'left', trailing, leading, className = '', wrapperClassName = '', ...rest },
  ref,
) {
  const cls = ['form-control', error ? 'has-error' : '', className].filter(Boolean).join(' ')
  const showLead = icon && iconPosition === 'left'
  const showTrail = icon && iconPosition === 'right'
  const style = {}
  if (showLead) style.paddingLeft = 40
  if (showTrail) style.paddingRight = 40
  const control = (
    <>
      {showLead ? <i className={`fas ${icon}`} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--nest-muted)', fontSize: 13 }} /> : leading}
      <input ref={ref} id={id} className={cls} style={style} {...rest} />
      {showTrail ? <i className={`fas ${icon}`} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--nest-muted)', fontSize: 13 }} /> : trailing}
    </>
  )
  return (
    <div className={`form-group ${wrapperClassName}`}>
      {label ? <label htmlFor={id}>{label}</label> : null}
      <div style={{ position: 'relative' }}>{control}</div>
      {error ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-danger)', fontWeight: 700 }}>{error}</div> : null}
      {hint ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-muted)' }}>{hint}</div> : null}
    </div>
  )
})

export default Input
