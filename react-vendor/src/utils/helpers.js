const BOOLEAN_KEY = /^(is_|has_|email_verified|verified|confirmed|enabled|disabled|published|featured|draft|locked|banned|private|public|approved|rejected|subscribed|unsubscribed)/i

export function prettyLabel(key) {
  if (!key) return ''
  const s = String(key)
  const spaced = s
    .replace(/_/g, ' ')
    .replace(/PRD([A-Z])/g, '$1')
    .replace(/PRD$/g, '')
    .replace(/^CAR([A-Z])/g, '$1')
    .replace(/\bAD\b/gi, '')
    .replace(/\bMage\b/gi, 'Image')
    .replace(/\bmage\b/g, 'Image')
    .replace(/\bURL\b/gi, 'Link')
    .replace(/\bUrl\b/g, 'Link')
    .replace(/\s+/g, ' ')
    .trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).replace(/([a-z])([A-Z])/g, '$1 $2')
}

export function statusTone(value, key) {
  const keyIsBool = BOOLEAN_KEY.test(String(key || ''))
  const s = String(value ?? '').toLowerCase()
  if (keyIsBool && (value === true || value === 'true' || s === 'yes')) return 'success'
  if (keyIsBool && (value === false || value === 'false' || s === 'no')) return 'neutral'
  if (['true', 'active', 'complete', 'completed', 'delivered', 'paid', 'in stock', 'confirmed', 'approved', 'verified', 'published', 'featured', 'public'].some((x) => s.includes(x))) return 'success'
  if (['pending', 'underway', 'processing', 'shipped', 'low', 'draft', 'review', 'wait', 'hold', 'moderation'].some((x) => s.includes(x))) return 'warning'
  if (['false', 'inactive', 'refund', 'cancel', 'out of stock', 'rejected', 'unverified', 'disabled', 'banned', 'private', 'expired', 'failed'].some((x) => s.includes(x))) return 'danger'
  return 'neutral'
}

function prettyBooleanValue(value, key) {
  if (typeof value !== 'boolean' && value !== 'true' && value !== 'false' && value !== 1 && value !== 0) return null
  const k = String(key || '').toLowerCase()
  const bool = value === true || value === 'true' || value === 1
  const map = {
    'is_active': ['Active', 'Inactive'],
    'prdisactive': ['Published', 'Unpublished'],
    'enabled': ['Enabled', 'Disabled'],
  }
  for (const pattern in map) {
    if (k.includes(pattern) || k.startsWith(pattern) || k.endsWith(pattern)) {
      return bool ? map[pattern][0] : map[pattern][1]
    }
  }
  return bool ? 'Yes' : 'No'
}

export function statusText(value, key) {
  const pretty = prettyBooleanValue(value, key)
  return pretty ?? (value === true ? 'Active' : value === false ? 'Inactive' : (value ?? '—'))
}

export function imageOf(row) {
  if (!row || typeof row !== 'object') return ''
  const tryKeys = [
    'product_image', 'additional_image_1', 'additional_image_2', 'additional_image_3', 'additional_image_4',
    'category_image', 'image', 'profile_picture',
    'image_url', 'cover_image', 'main_image', 'thumbnail', 'thumbnail_url',
    'photo', 'photo_url', 'logo', 'logo_url', 'banner', 'banner_image',
  ]
  for (const k of tryKeys) {
    if (row[k]) {
      const v = row[k]
      if (typeof v === 'string') return v
      if (typeof v === 'object' && v !== null) {
        if (typeof v.url === 'string') return v.url
        if (typeof v.image === 'string') return v.image
      }
    }
  }
  return ''
}

export function isImageKey(k) {
  if (!k) return false
  const s = String(k).toLowerCase()
  return s === 'image' || s === 'photo' || s === 'logo' || s === 'thumbnail' ||
    s === 'banner' || s === 'cover_image' || s === 'main_image' ||
    s === 'prdimage' || s === 'product_image' || s === 'category_image' ||
    s.startsWith('additional_image') || s.startsWith('image') ||
    s.endsWith('_image') || s.endsWith('_photo') || s.endsWith('_logo')
}

export function formatCellValue(value, key, row) {
  if (value === null || value === undefined || value === '') return '—'
  if (key && typeof value === 'boolean') return statusText(value, key)
  const k = String(key || '').toLowerCase()
  if (k.includes('rating') || k === 'rate') return `⭐ ${Number(value).toFixed(1)}`
  if (['price', 'amount', 'total', 'subtotal', 'shipping', 'tax', 'discount', 'fee', 'balance', 'blance', 'income', 'revenue', 'profit', 'cost', 'salary', 'request_amount'].some((x) => k.includes(x))) {
    const n = Number(value)
    if (!isNaN(n)) return `$${n.toFixed(2)}`
  }
  if (typeof value === 'boolean') return statusText(value, key)
  if (Array.isArray(value)) return value.length ? String(value.length) : '—'
  if (typeof value === 'object') return JSON.stringify(value)
  const s = String(value)
  return s.length > 90 ? s.slice(0, 90) + '…' : s
}

export function isBoolKey(k) {
  return BOOLEAN_KEY.test(String(k || ''))
}

export function guessType(name) {
  const n = String(name || '').toLowerCase()
  if (isBoolKey(n) || n.startsWith('prdis')) return 'checkbox'
  if (n.includes('password')) return 'password'
  if (n.includes('description') || n.includes('notes') || n.includes('address') || n.includes('bio') || n.includes('content') || n.includes('message') || n.includes('details') || n.includes('detail')) return 'textarea'
  if (n === 'id' || n.includes('_id') || n.endsWith('count') || n.endsWith('price') || n.endsWith('amount') || n.endsWith('total') || n === 'age' || n === 'quantity' || n === 'stock' || n.includes('blance') || n.includes('balance') || n.includes('rating') || n === 'rate' || n === 'priority' || n === 'position' || n === 'sort' || n === 'available') return 'number'
  if (n.includes('email')) return 'email'
  if (n.includes('phone') || n.includes('mobile') || n.includes('whatsapp')) return 'tel'
  if (n.includes('website') || n.includes('url') || n.endsWith('_link')) return 'url'
  if (isImageKey(n) || n.includes('_file') || n.includes('attachment')) return 'file'
  return 'text'
}

export function formatDate(val) {
  if (!val) return '—'
  try {
    const d = new Date(val)
    if (isNaN(d.getTime())) return String(val)
    return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return String(val)
  }
}
