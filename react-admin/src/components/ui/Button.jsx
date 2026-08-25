import { forwardRef } from 'react'

const variants = {
  primary: 'nest-btn-primary',
  default: 'nest-btn-default',
  ghost: 'nest-btn-ghost',
  danger: 'nest-btn-danger',
  edit: 'nest-btn-edit',
  info: 'nest-btn-info',
}

const sizes = {
  sm: 'nest-btn-sm',
  lg: 'nest-btn-lg',
}

const Button = forwardRef(function Button(
  { as: Comp = 'button', variant = 'primary', size, children, className = '', icon, iconRight, loading, disabled, ...rest },
  ref,
) {
  const cls = ['nest-btn', variants[variant] || variants.primary, sizes[size] || '', className].filter(Boolean).join(' ')
  return (
    <Comp ref={ref} className={cls} disabled={disabled || loading} {...rest}>
      {loading ? <i className="fas fa-spinner fa-spin" /> : (icon ? <i className={`fas ${icon}`} /> : null)}
      {icon && children ? ' ' : null}
      {children}
      {iconRight && !loading ? <> {<i className={`fas ${iconRight}`} />}</> : null}
    </Comp>
  )
})

export default Button
