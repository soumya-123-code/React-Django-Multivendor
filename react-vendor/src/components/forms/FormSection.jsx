import Card from '../ui/Card'

export default function FormSection({
  title,
  subtitle,
  description,
  children,
  accentTone = 'green',
  accent,
  columns = 1,
  gap = 18,
  footer,
  compact,
  className = '',
}) {
  const colStyle = columns > 1
    ? { display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap, alignItems: 'start' }
    : undefined
  return (
    <Card className={className} accent={accent}>
      {title ? <Card.Head title={title} subtitle={subtitle} tone={accentTone} /> : null}
      <Card.Body className={compact ? 'nest-card-body-compact' : ''}>
        {description ? <p style={{ color: 'var(--nest-muted)', margin: '0 0 18px', fontSize: 13, lineHeight: 1.6 }}>{description}</p> : null}
        {colStyle ? <div style={colStyle}>{children}</div> : children}
      </Card.Body>
      {footer ? <Card.Foot>{footer}</Card.Foot> : null}
    </Card>
  )
}
