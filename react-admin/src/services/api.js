const API = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'nest_admin_token'
const REFRESH_KEY = 'nest_admin_refresh'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (access, refresh) => {
  if (access) localStorage.setItem(TOKEN_KEY, access)
  else localStorage.removeItem(TOKEN_KEY)
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
}
export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

async function refreshAccess() {
  const refresh = localStorage.getItem(REFRESH_KEY)
  if (!refresh) return null
  const res = await fetch(`${API}/auth/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    clearAuth()
    return null
  }
  if (data.access) setToken(data.access)
  return data.access
}

export async function api(path, options = {}, retry = true) {
  const headers = { ...(options.headers || {}) }
  if (!(options.body instanceof FormData) && options.body) headers['Content-Type'] = 'application/json'
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`
  const res = await fetch(`${API}${path}`, { ...options, headers })
  if (res.status === 401 && retry && path !== '/auth/login/' && path !== '/auth/refresh/') {
    const next = await refreshAccess()
    if (next) return api(path, options, false)
  }
  let data = null
  try {
    const text = await res.text()
    data = text ? JSON.parse(text) : {}
  } catch {
    data = {}
  }
  if (!res.ok) throw new Error(data.detail || data.message || 'Request failed')
  if (data.access) setToken(data.access, data.refresh)
  return data
}

export default api
export const apiBase = API

export { GROUPS, LABELS, API_SLUG, NAV_ICON, BOTTOM_NAV, ACCOUNT_NAV, resourceTitle } from '../config/navigation'

