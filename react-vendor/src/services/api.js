const API = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'nest_vendor_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (access) => {
  if (access) localStorage.setItem(TOKEN_KEY, access)
  else localStorage.removeItem(TOKEN_KEY)
}
export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY)
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) }
  if (!(options.body instanceof FormData) && options.body) headers['Content-Type'] = 'application/json'
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`
  const res = await fetch(`${API}${path}`, { ...options, headers })
  let data = null
  try {
    const text = await res.text()
    data = text ? JSON.parse(text) : {}
  } catch {
    data = {}
  }
  if (!res.ok) throw new Error(data.detail || data.message || 'Request failed')
  if (data.access) setToken(data.access)
  return data
}

export default api
export const apiBase = API
