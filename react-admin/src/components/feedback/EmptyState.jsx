export default function EmptyState({ title = 'No data', text = 'There are no records to show yet.', action, icon = 'fa-box-open' }) {
  return (
    <div className="nest-empty">
      <div className="nest-empty-icon"><i className={`fas ${icon}`} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  )
}
