const API = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'nest_store_token'
const CART_KEY = 'nest_cart_id'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}
export function getCartId() {
  return localStorage.getItem(CART_KEY)
}
export function setCartId(id) {
  if (id) localStorage.setItem(CART_KEY, String(id))
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) }
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json'
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const cartId = getCartId()
  if (cartId) headers['X-Cart-Id'] = cartId
  const res = await fetch(`${API}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.detail || data.message || 'Request failed')
    err.data = data
    err.status = res.status
    throw err
  }
  if (data.cart_id) setCartId(data.cart_id)
  if (data.access) setToken(data.access)
  return data
}

export const storeApi = {
  bootstrap: () => api('/bootstrap/'),
  home: () => api('/home/'),
  products: (params = '') => api(`/products/${params}`),
  product: (slug) => api(`/products/${slug}/`),
  rate: (body) => api('/products-rate/', { method: 'POST', body: JSON.stringify(body) }),
  categories: () => api('/categories/'),
  vendors: (params = '') => api(`/vendors/${params}`),
  vendor: (slug) => api(`/vendors/${slug}/`),
  cart: () => api('/cart/'),
  addToCart: (body) => api('/cart/', { method: 'POST', body: JSON.stringify(body) }),
  coupon: (code) => api('/cart/coupon/', { method: 'POST', body: JSON.stringify({ code }) }),
  removeItem: (id) => api(`/cart/remove/${id}/`, { method: 'POST' }),
  billing: (body) => api('/checkout/billing/', { method: 'POST', body: JSON.stringify(body) }),
  cash: () => api('/checkout/cash/', { method: 'POST', body: '{}' }),
  balance: () => api('/checkout/balance/', { method: 'POST', body: '{}' }),
  stripe: (body) => api('/checkout/stripe/', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => api('/auth/register/', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => api('/auth/login/', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/auth/me/'),
  updateMe: (body) => api('/auth/me/', { method: 'PUT', body: body instanceof FormData ? body : JSON.stringify(body) }),
  password: (body) => api('/auth/password/', { method: 'POST', body: JSON.stringify(body) }),
  orders: (params = '') => api(`/account/orders/${params}`),
  order: (id) => api(`/account/orders/${id}/`),
  tracking: (id) => api(`/account/tracking/?order_id=${id}`),
  downloads: () => api('/account/downloads/'),
  blog: (params = '') => api(`/blog/${params}`),
  post: (slug) => api(`/blog/${slug}/`),
  comment: (slug, body) => api(`/blog/${slug}/`, { method: 'POST', body: JSON.stringify(body) }),
  page: (slug) => api(`/pages/${slug}/`),
  contact: (body) => api('/contact/', { method: 'POST', body: JSON.stringify(body) }),
  newsletter: (email) => api('/newsletter/', { method: 'POST', body: JSON.stringify({ email, value: email }) }),
  currency: (code) => api('/currency/', { method: 'POST', body: JSON.stringify({ currency: code }) }),
  updateCart: (body) => api('/cart/update/', { method: 'POST', body: JSON.stringify(body) }),
  razorpay: () => api('/checkout/razorpay/', { method: 'POST', body: '{}' }),
  paypal: () => api('/checkout/paypal/', { method: 'POST', body: '{}' }),
  paymob: () => api('/checkout/paymob/', { method: 'POST', body: '{}' }),
  fatoorah: () => api('/checkout/fatoorah/', { method: 'POST', body: '{}' }),
  passwordReset: (body) => api('/auth/password-reset/', { method: 'POST', body: JSON.stringify(typeof body === 'string' ? { email: body } : body) }),
  passwordResetConfirm: (uid, token, body) => api(`/auth/password-reset-confirm/${uid}/${token}/`, { method: 'POST', body: JSON.stringify(body) }),
  captcha: () => api('/captcha/'),
  cancelOrder: (id) => api(`/account/orders/${id}/cancel/`, { method: 'POST', body: '{}' }),
}
