import axios from 'axios'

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
  description?: string
  photo?: string
}

export interface OrderItem {
  product_id: number
  quantity: number
}

export interface Order {
  id: number
  order_code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  shipping_fee: number
  total: number
  status: string
  created_at: string
  items: {
    id: number
    order_id: number
    product_id: number
    product_name: string
    unit_price: number
    quantity: number
  }[]
}

export const GRADE_LABELS: Record<string, string> = {
  A: 'Like new',
  B: 'Light wear',
  C: 'Visible wear',
  Parts: 'For parts',
}

export const GRADE_COLORS: Record<string, string> = {
  A: '#22c55e',
  B: '#3b82f6',
  C: '#f59e0b',
  Parts: '#ef4444',
}

export const SHIPPING_FEE = 30000

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
