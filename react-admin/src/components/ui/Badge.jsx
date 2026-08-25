import { statusTone, statusText } from '../../utils/helpers'

export default function Badge({ value, key: k, tone, children }) {
  if (children != null) {
    return <span className={`nest-badge nest-badge-${tone || 'neutral'}`}>{children}</span>
  }
  const text = statusText(value, k)
  return <span className={`nest-badge nest-badge-${tone || statusTone(value, k)}`}>{String(text)}</span>
}
