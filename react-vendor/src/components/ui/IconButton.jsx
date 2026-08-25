const variants = {
  default: 'nest-icon-btn',
  ghost: 'nest-icon-btn nest-tool-btn',
  primary: 'nest-icon-btn nest-icon-btn-primary',
}

export default function IconButton({ icon, variant = 'default', title, className = '', children, ...rest }) {
  const cls = [variants[variant] || variants.default, className].filter(Boolean).join(' ')
  return (
    <button type="button" className={cls} aria-label={title} title={title} {...rest}>
      {icon ? <i className={`fas ${icon}`} /> : children}
    </button>
  )
}
