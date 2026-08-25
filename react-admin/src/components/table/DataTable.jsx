import { prettyLabel } from '../../utils/helpers'
import Badge from '../ui/Badge'
import Avatar from '../ui/Avatar'
import { imageOf, formatCellValue } from '../../utils/helpers'

function getCellIcon(key) {
  if (/edit/.test(key)) return 'fa-pen'
  if (/delete|remove|trash/.test(key)) return 'fa-trash'
  if (/view|show|detail/.test(key)) return 'fa-eye'
  return null
}

export default function DataTable({
  columns = [],
  rows = [],
  rowNumbered = true,
  pageOffset = 0,
  onRowClick,
  actions,
  empty,
  loading,
  titleKey = null,
  idKey = 'id',
}) {
  if (!rows.length && !loading) return empty || null
  return (
    <div className="nest-table-wrap">
      <table className="nest-table">
        <thead>
          <tr>
            {rowNumbered ? <th style={{ width: 44 }}>#</th> : null}
            {columns.map((col) => (
              <th key={col.key || col.label} style={col.width ? { width: col.width } : undefined}>
                {col.label || prettyLabel(col.key)}
              </th>
            ))}
            {actions ? <th style={{ width: 140, textAlign: 'right' }}>Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const id = row[idKey] ?? i
            const titleCell = titleKey ? row[titleKey] : null
            return (
              <tr
                key={id}
                onClick={onRowClick ? () => onRowClick(row, i) : undefined}
                style={onRowClick ? { cursor: 'pointer' } : undefined}
              >
                {rowNumbered ? <td style={{ color: 'var(--nest-muted)', fontWeight: 700, fontSize: 12 }}>{pageOffset + i + 1}</td> : null}
                {columns.map((col) => {
                  const key = col.key
                  const raw = row?.[key]
                  const rendered = col.render ? col.render(raw, row, i) : formatCellValue(raw, key, row)
                  if (key === 'status' || key.endsWith('_status') || /^is_/.test(key) || key === 'active' || key === 'PRDISactive') {
                    return <td key={key}><Badge value={raw} key={key} /></td>
                  }
                  if ((titleKey && key === titleKey) || col.titleFirst) {
                    const img = imageOf(row)
                    return (
                      <td key={key}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <Avatar src={img} name={titleCell} size={34} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, color: 'var(--nest-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{rendered}</div>
                            {id != null ? <small style={{ color: 'var(--nest-muted)', fontWeight: 600, fontSize: 11 }}>ID: {String(id).slice(0, 8)}{String(id).length > 8 ? '…' : ''}</small> : null}
                          </div>
                        </div>
                      </td>
                    )
                  }
                  if (col.image || col.avatar) {
                    const src = typeof col.image === 'function' ? col.image(row) : raw
                    return (
                      <td key={key}>
                        <Avatar src={src} name={titleCell || row.name || row.title} size={36} />
                      </td>
                    )
                  }
                  return <td key={key} style={col.nowrap ? { whiteSpace: 'nowrap' } : undefined}>{rendered}</td>
                })}
                {actions ? (
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      {Array.isArray(actions) ? actions : actions(row, i)}
                    </div>
                  </td>
                ) : null}
              </tr>
            )
          })}
          {loading ? (
            <tr>
              <td colSpan={columns.length + (rowNumbered ? 1 : 0) + (actions ? 1 : 0)} style={{ padding: '24px 18px' }}>
                <div className="nest-skeleton">
                  <div className="nest-skel-line" />
                  <div className="nest-skel-line short" />
                  <div className="nest-skel-line" style={{ width: '65%' }} />
                </div>
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  )
}
