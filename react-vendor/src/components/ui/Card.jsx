export function Card({ className = '', style, children, accent }) {
  return (
    <div className={`nest-card ${className}`} style={style}>
      {accent ? (
        <div style={{ position: 'absolute', left: 0, top: 22, bottom: 22, width: 4, borderRadius: '0 3px 3px 0', background: accent }} aria-hidden />
      ) : null}
      {children}
    </div>
  )
}

export function CardHead({ title, subtitle, children: tools, accent, tone = 'green' }) {
  const barColors = {
    green: 'linear-gradient(180deg, var(--nest-green) 0%, var(--nest-green-dark) 100%)',
    blue: 'linear-gradient(180deg, var(--nest-info) 0%, #1e6fb8 100%)',
    purple: 'linear-gradient(180deg, var(--nest-purple) 0%, #7c3aed 100%)',
    orange: 'linear-gradient(180deg, var(--nest-gold) 0%, #e28e1c 100%)',
    red: 'linear-gradient(180deg, var(--nest-danger) 0%, #c53030 100%)',
  }
  return (
    <div className="nest-card-head">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{
          width: 4, height: 22, borderRadius: 3,
          background: accent || barColors[tone] || barColors.green,
        }} />
        {typeof title === 'string' ? <h3 style={{ margin: 0 }}>{title}</h3> : title}
        {subtitle ? <small style={{ marginLeft: 10, color: 'var(--nest-muted)', fontWeight: 600, fontSize: 12 }}>{subtitle}</small> : null}
      </div>
      {tools ? <div className="nest-card-tools" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{tools}</div> : null}
    </div>
  )
}

export function CardBody({ className = '', style, children }) {
  return <div className={`nest-card-body ${className}`} style={style}>{children}</div>
}

export function CardFoot({ className = '', style, children }) {
  return <div className={`nest-card-foot ${className}`} style={style}>{children}</div>
}

Card.Head = CardHead
Card.Body = CardBody
Card.Foot = CardFoot

export default Card
