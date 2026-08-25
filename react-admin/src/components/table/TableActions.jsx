import { Link } from 'react-router-dom'
import IconButton from '../ui/IconButton'

export default function TableActions({ editTo, onEdit, onDelete, onView, viewTo, size = 'sm', row }) {
  return (
    <>
      {onView || viewTo ? (
        viewTo ? (
          <Link to={typeof viewTo === 'function' ? viewTo(row) : viewTo} className="nest-btn nest-btn-ghost" style={{ padding: size === 'sm' ? '6px 10px' : undefined, fontSize: 13 }} title="View">
            <i className="fas fa-eye" />
          </Link>
        ) : (
          <IconButton icon="fa-eye" title="View" variant="ghost" onClick={() => onView?.(row)} />
        )
      ) : null}
      {onEdit || editTo ? (
        editTo ? (
          <Link to={typeof editTo === 'function' ? editTo(row) : editTo} className="nest-btn nest-btn-edit" style={{ padding: size === 'sm' ? '6px 10px' : undefined, fontSize: 13 }} title="Edit">
            <i className="fas fa-pen" />
          </Link>
        ) : (
          <IconButton icon="fa-pen" title="Edit" variant="ghost" onClick={() => onEdit?.(row)} />
        )
      ) : null}
      {onDelete ? (
        <button type="button" className="nest-btn nest-btn-danger" style={{ padding: size === 'sm' ? '6px 10px' : undefined, fontSize: 13 }} onClick={() => onDelete?.(row)} title="Delete">
          <i className="fas fa-trash" />
        </button>
      ) : null}
    </>
  )
}
