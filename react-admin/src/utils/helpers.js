import { LABEL_MAP } from '../config/fields'

const BOOLEAN_KEY = /^(is_|has_|email_verified|verified|confirmed|enabled|disabled|published|featured|draft|locked|banned|private|public|approved|rejected|subscribed|unsubscribed)/i

export function prettyLabel(key) {
  if (!key) return ''
  if (LABEL_MAP[key]) return LABEL_MAP[key]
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
    'is_staff': ['Staff', 'Not Staff'],
    'is_superuser': ['Admin', 'Not Admin'],
    'is_verified': ['Verified', 'Not Verified'],
    'email_verified': ['Email Verified', 'Email Not Verified'],
    'verified': ['Verified', 'Not Verified'],
    'confirmed': ['Confirmed', 'Not Confirmed'],
    'approved': ['Approved', 'Not Approved'],
    'published': ['Published', 'Unpublished'],
    'featured': ['Featured', 'Not Featured'],
    'is_staff_user': ['Staff', 'Not Staff'],
    'is_vendor': ['Vendor', 'Not Vendor'],
    'is_customer': ['Customer', 'Not Customer'],
    'is_blocked': ['Blocked', 'Not Blocked'],
    'enabled': ['Enabled', 'Disabled'],
    'disabled': ['Disabled', 'Enabled'],
    'prdisactive': ['Published', 'Unpublished'],
    'is_default': ['Default', 'Not Default'],
    'private': ['Private', 'Public'],
    'public': ['Public', 'Private'],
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
    'site_logo', 'favicon', 'login_image', 'footer_image',
    'CARImage', 'ad_mage', 'ADImage', 'ADimage', 'AdImage',
    'PRDImage', 'PRDIImage',
  ]
  for (const k of tryKeys) {
    if (row[k]) {
      const v = row[k]
      if (typeof v === 'string') return v
      if (typeof v === 'object' && v !== null) {
        if (typeof v.url === 'string') return v.url
        if (typeof v.image === 'string') return v.image
        if (typeof v.thumbnail === 'string') return v.thumbnail
        if (typeof v.path === 'string') return v.path
      }
    }
  }
  if (Array.isArray(row.images) && row.images.length) {
    const first = row.images[0]
    if (typeof first === 'string') return first
    if (first && typeof first === 'object') {
      if (typeof first.url === 'string') return first.url
      if (typeof first.image === 'string') return first.image
    }
  }
  for (const k of Object.keys(row)) {
    const lk = k.toLowerCase()
    if (lk.endsWith('_url') || lk.endsWith('_image') || lk.endsWith('_photo') || lk.endsWith('_logo') || lk.endsWith('_thumbnail') || lk.endsWith('_mage') || lk.startsWith('image')) {
      if (typeof row[k] === 'string' && /\.(png|jpe?g|gif|webp|svg|avif)(\?|$)/i.test(row[k])) return row[k]
      if (typeof row[k] === 'object' && row[k] && typeof row[k].url === 'string') return row[k].url
    }
  }
  return ''
}

export function isImageKey(k) {
  if (!k) return false
  const s = String(k).toLowerCase()
  return s === 'image' || s === 'photo' || s === 'logo' || s === 'thumbnail' ||
    s === 'banner' || s === 'cover_image' || s === 'main_image' ||
    s === 'prdimage' || s === 'prdiimage' || s === 'product_image' || s === 'category_image' ||
    s === 'carimage' || s === 'ad_mage' || s === 'adimage' || s === 'site_logo' || s === 'favicon' ||
    s === 'login_image' || s === 'footer_image' || s === 'profile_picture' ||
    s.startsWith('additional_image') || s.startsWith('image') ||
    s.endsWith('_image') || s.endsWith('_photo') || s.endsWith('_logo') ||
    s.endsWith('_thumbnail') || s.endsWith('_banner') || s.endsWith('_mage') ||
    (s.endsWith('_url') && (s.includes('image') || s.includes('photo') || s.includes('logo') || s.includes('thumbnail')))
}

export function formatCellValue(value, key, row) {
  if (value === null || value === undefined || value === '') return '—'
  if (key === 'permissions' && Array.isArray(value)) return `${value.length} permissions`
  if (key === 'groups' && Array.isArray(value)) return value.map((g) => (typeof g === 'object' ? g.name : g)).join(', ') || '—'
  if (key && typeof value === 'boolean') {
    return statusText(value, key)
  }
  const k = String(key || '').toLowerCase()
  if (k.includes('rating') || k === 'rate') return `⭐ ${Number(value).toFixed(1)}`
  if (['price', 'amount', 'total', 'subtotal', 'shipping', 'tax', 'discount', 'fee', 'balance', 'blance', 'income', 'revenue', 'profit', 'cost', 'salary'].some((x) => k.includes(x))) {
    const n = Number(value)
    if (!isNaN(n)) return `$${n.toFixed(2)}`
  }
  if (k.includes('image') || k === 'photo' || k === 'logo' || k === 'thumbnail' || k.endsWith('_url')) return typeof value === 'string' && value.length ? '[View File]' : '—'
  if (typeof value === 'boolean') return statusText(value, key)
  if (Array.isArray(value)) return value.length ? String(value.length) : '—'
  if (typeof value === 'object') return JSON.stringify(value)
  const s = String(value)
  return s.length > 90 ? s.slice(0, 90) + '…' : s
}

export function isDateKey(k) {
  return /date|time|created|updated|joined|at$/i.test(String(k || ''))
}

export function isBoolKey(k) {
  return BOOLEAN_KEY.test(String(k || ''))
}

export function guessType(name) {
  const n = String(name || '').toLowerCase()
  if (isBoolKey(n) || n.startsWith('prdis') || n === 'is_staff_user') return 'checkbox'
  if (n.includes('password') || n === 'token' || n.endsWith('_secret')) return 'password'
  if (n.includes('description') || n.includes('notes') || n.includes('address') || n.includes('bio') || n.includes('content') || n.includes('message') || n.includes('details') || n.includes('detail')) return 'textarea'
  if (n === 'id' || n.includes('_id') || n.endsWith('count') || n.endsWith('price') || n.endsWith('amount') || n.endsWith('total') || n === 'age' || n === 'quantity' || n === 'stock' || n.includes('blance') || n.includes('balance') || n.includes('rating') || n === 'rate' || n === 'priority' || n === 'position' || n === 'sort') return 'number'
  if (n.includes('email')) return 'email'
  if (isDateKey(n)) return 'date'
  if (n.includes('image') || n === 'photo' || n === 'logo' || n === 'thumbnail' || n.includes('_file') || n.includes('attachment')) return 'file'
  if (n.endsWith('color') || n === 'color') return 'color'
  if (n.includes('phone') || n.includes('mobile') || n.includes('whatsapp')) return 'tel'
  if (n.includes('website') || n.includes('url') || n.endsWith('_link')) return 'url'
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
