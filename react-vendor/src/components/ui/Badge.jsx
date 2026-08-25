import { statusTone, statusText } from '../../utils/helpers'

export default function Badge({ value, name, tone, children }) {
  if (children != null) {
    return <span className={`nest-badge nest-badge-${tone || 'neutral'}`}>{children}</span>
  }
  const text = statusText(value, name)
  return <span className={`nest-badge nest-badge-${tone || statusTone(value, name)}`}>{String(text)}</span>
}
