import axios, { isAxiosError } from 'axios'
import type { OrderStatus } from '../lib/catalog'

const api = axios.create({ baseURL: '/api' })

export default api

export interface Product {
  id: number
  name: string
  category: string
  grade: string
  battery: number
  price: number
  stock: number
  description?: string | null
  photo?: string | null
}

export type ProductInput = Omit<Product, 'id'>

export interface OrderLine {
  id: number
  order_id: number
  product_id: number
  product_name: string
  unit_price: number
  quantity: number
}

export interface Order {
  id: number
  order_code: string
  user_id: number | null
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  shipping_fee: number
  subtotal: number
  total: number
  status: OrderStatus
  created_at: string
  items: OrderLine[]
}

export interface Overview {
  revenue: number
  order_count: number
  orders_by_status: Partial<Record<OrderStatus, number>>
  low_stock_products: Product[]
}

export interface ProductFilters {
  search?: string
  category?: string
  grade?: string
  sort?: string
}

export const imageUrl = (photo?: string | null) => (photo ? `/images/${encodeURIComponent(photo)}` : null)

export const fetchProducts = (f: ProductFilters = {}) =>
  api
    .get<Product[]>('/products', {
      params: Object.fromEntries(Object.entries(f).filter(([, v]) => v)),
    })
    .then((r) => r.data)

export const fetchProduct = (id: number | string) => api.get<Product>(`/products/${id}`).then((r) => r.data)
export const fetchImages = () => api.get<string[]>('/images').then((r) => r.data)
export const fetchOrders = () => api.get<Order[]>('/orders').then((r) => r.data)
export const fetchOrderByCode = (code: string) => api.get<Order>(`/orders/code/${encodeURIComponent(code)}`).then((r) => r.data)
export const fetchOverview = () => api.get<Overview>('/admin/overview').then((r) => r.data)
export const fetchMyOrders = () => api.get<Order[]>('/me/orders').then((r) => r.data)

// ── Accounts ──
export type Role = 'user' | 'admin'

export interface User {
  id: number
  email: string
  name: string
  role: Role
}

/** The signed-in account, or null for a guest. */
export const fetchMe = () => api.get<User | null>('/auth/me').then((r) => r.data ?? null)
export const login = (body: { email: string; password: string }) => api.post<User>('/auth/login', body).then((r) => r.data)
export const register = (body: { name: string; email: string; password: string }) =>
  api.post<User>('/auth/register', body).then((r) => r.data)
export const logout = () => api.post('/auth/logout')

export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (isAxiosError(err)) {
    const detail = err.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg)
    if (!err.response) return 'Cannot reach the server. Is `npm run dev` running?'
  }
  return fallback
}
