import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'nest_store_token';
const CART_KEY = 'nest_cart_id';

export function apiBaseUrl(): string {
  if (typeof process !== 'undefined' && process.env?.API_URL) {
    return process.env.API_URL;
  }
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000/api';
  }
  return 'http://127.0.0.1:8000/api';
}

export async function api(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const cartId = await AsyncStorage.getItem(CART_KEY);
  if (cartId) {
    headers['X-Cart-Id'] = cartId;
  }
  const res = await fetch(`${apiBaseUrl()}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.detail || data.message || 'Request failed') as Error & {
      status?: number;
      data?: unknown;
    };
    err.status = res.status;
    err.data = data;
    throw err;
  }
  if (data.access) {
    await AsyncStorage.setItem(TOKEN_KEY, data.access);
  }
  if (data.cart_id) {
    await AsyncStorage.setItem(CART_KEY, String(data.cart_id));
  }
  return data;
}

export async function clearSession() {
  await AsyncStorage.multiRemove([TOKEN_KEY, CART_KEY]);
}

export const storeApi = {
  bootstrap: () => api('/bootstrap/'),
  home: () => api('/home/'),
  products: (params = '') => api(`/products/${params}`),
  product: (slug: string) => api(`/products/${slug}/`),
  rate: (body: object) => api('/products-rate/', { method: 'POST', body: JSON.stringify(body) }),
  categories: () => api('/categories/'),
  vendors: (params = '') => api(`/vendors/${params}`),
  vendor: (slug: string) => api(`/vendors/${slug}/`),
  cart: () => api('/cart/'),
  addToCart: (body: object) => api('/cart/', { method: 'POST', body: JSON.stringify(body) }),
  coupon: (code: string) => api('/cart/coupon/', { method: 'POST', body: JSON.stringify({ code }) }),
  removeItem: (id: number) => api(`/cart/remove/${id}/`, { method: 'POST' }),
  updateCart: (body: object) => api('/cart/update/', { method: 'POST', body: JSON.stringify(body) }),
  billing: (body: object) => api('/checkout/billing/', { method: 'POST', body: JSON.stringify(body) }),
  cash: () => api('/checkout/cash/', { method: 'POST', body: '{}' }),
  balance: () => api('/checkout/balance/', { method: 'POST', body: '{}' }),
  stripe: (body: object) => api('/checkout/stripe/', { method: 'POST', body: JSON.stringify(body) }),
  razorpay: () => api('/checkout/razorpay/', { method: 'POST', body: '{}' }),
  paypal: () => api('/checkout/paypal/', { method: 'POST', body: '{}' }),
  paymob: () => api('/checkout/paymob/', { method: 'POST', body: '{}' }),
  fatoorah: () => api('/checkout/fatoorah/', { method: 'POST', body: '{}' }),
  register: (body: object) => api('/auth/register/', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: object) => api('/auth/login/', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/auth/me/'),
  updateMe: (body: object) => api('/auth/me/', { method: 'PUT', body: JSON.stringify(body) }),
  password: (body: object) => api('/auth/password/', { method: 'POST', body: JSON.stringify(body) }),
  passwordReset: (email: string) =>
    api('/auth/password-reset/', { method: 'POST', body: JSON.stringify({ email }) }),
  orders: () => api('/account/orders/'),
  order: (id: number | string) => api(`/account/orders/${id}/`),
  tracking: (id: number | string) => api(`/account/tracking/?order_id=${id}`),
  downloads: () => api('/account/downloads/'),
  cancelOrder: (id: number) => api(`/account/orders/${id}/cancel/`, { method: 'POST', body: '{}' }),
  blog: (params = '') => api(`/blog/${params}`),
  post: (slug: string) => api(`/blog/${slug}/`),
  comment: (slug: string, body: object) =>
    api(`/blog/${slug}/`, { method: 'POST', body: JSON.stringify(body) }),
  contact: (body: object) => api('/contact/', { method: 'POST', body: JSON.stringify(body) }),
};
