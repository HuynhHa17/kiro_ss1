import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cart'
import api, { formatPrice, SHIPPING_FEE } from '../api/client'

interface FormData {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
}

type Errors = Partial<Record<keyof FormData, string>>

export default function Checkout() {
  const { items, clear } = useCartStore()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormData>({
    customer_name: '', customer_phone: '', customer_email: '', customer_address: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const total = subtotal + SHIPPING_FEE

  const validate = (): boolean => {
    const e: Errors = {}
    if (!form.customer_name.trim()) e.customer_name = 'Vui lòng nhập họ tên'
    if (!form.customer_phone.trim()) e.customer_phone = 'Vui lòng nhập số điện thoại'
    if (!form.customer_email.trim()) e.customer_email = 'Vui lòng nhập email'
    if (!form.customer_address.trim()) e.customer_address = 'Vui lòng nhập địa chỉ'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      const payload = {
        ...form,
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      }
      const res = await api.post('/orders', payload)
      clear()
      navigate('/confirmation', { state: { order_code: res.data.order_code, total: res.data.total } })
    } catch (err: any) {
      alert(err?.response?.data?.detail ?? 'Đặt hàng thất bại')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    navigate('/')
    return null
  }

  const field = (key: keyof FormData, label: string, type = 'text') => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>{label} *</label>
      <input
        type={type} value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        style={{
          width: '100%', padding: '10px 12px', borderRadius: 6,
          border: `1px solid ${errors[key] ? '#ef4444' : '#ccc'}`,
          boxSizing: 'border-box',
        }}
      />
      {errors[key] && <span style={{ color: '#ef4444', fontSize: 12 }}>{errors[key]}</span>}
    </div>
  )

  return (
    <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 20 }}>Thông tin đặt hàng</h1>
      <form onSubmit={handleSubmit} style={{ background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        {field('customer_name', 'Họ và tên')}
        {field('customer_phone', 'Số điện thoại', 'tel')}
        {field('customer_email', 'Email', 'email')}
        {field('customer_address', 'Địa chỉ giao hàng')}

        <div style={{ borderTop: '1px solid #eee', paddingTop: 16, marginTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, color: '#888' }}>
            <span>{items.length} sản phẩm</span><span>{formatPrice(subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, color: '#888' }}>
            <span>Phí ship</span><span>{formatPrice(SHIPPING_FEE)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18 }}>
            <span>Tổng cộng</span><span>{formatPrice(total)}</span>
          </div>
        </div>

        <button type="submit" disabled={submitting}
          style={{
            marginTop: 20, width: '100%', background: '#04232E', color: '#fff',
            border: 'none', borderRadius: 8, padding: '14px', fontSize: 16,
            fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer',
            opacity: submitting ? 0.7 : 1,
          }}>
          {submitting ? 'Đang xử lý...' : 'Đặt hàng (không thanh toán online)'}
        </button>
      </form>
    </div>
  )
}
