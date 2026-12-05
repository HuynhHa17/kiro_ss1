import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import api, { errorMessage } from '../api/client'
import { useCartStore } from '../store/cart'
import { useAuth } from '../hooks/useAuth'
import OrderSummary from '../components/OrderSummary'
import { validateCheckout, type CheckoutErrors, type CheckoutForm } from '../lib/validation'

const FIELDS: { key: keyof CheckoutForm; label: string; type: string; autoComplete: string; multiline?: boolean }[] = [
  { key: 'customer_name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { key: 'customer_phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
  { key: 'customer_email', label: 'Email', type: 'email', autoComplete: 'email' },
  { key: 'customer_address', label: 'Delivery address', type: 'text', autoComplete: 'street-address', multiline: true },
]

export default function Checkout() {
  const items = useCartStore((s) => s.items)
  const clear = useCartStore((s) => s.clear)
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user, isGuest } = useAuth()
  const [form, setForm] = useState<CheckoutForm>({
    customer_name: '', customer_phone: '', customer_email: '', customer_address: '',
  })
  // Fill name and email from the account once it has loaded, without overwriting typing.
  const [prefilledFor, setPrefilledFor] = useState<number | null>(null)
  if (user && prefilledFor !== user.id) {
    setPrefilledFor(user.id)
    setForm((f) => ({
      ...f,
      customer_name: f.customer_name || user.name,
      customer_email: f.customer_email || user.email,
    }))
  }
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (items.length === 0 && !submitting) return <Navigate to="/cart" replace />

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const found = validateCheckout(form)
    setErrors(found)
    setServerError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const res = await api.post<{ order_code: string }>('/orders', {
        ...form,
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      })
      await qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['orders'] })
      qc.invalidateQueries({ queryKey: ['my-orders'] })
      qc.invalidateQueries({ queryKey: ['overview'] })
      navigate(`/order/${res.data.order_code}`, { replace: true })
      clear()
    } catch (err) {
      setServerError(errorMessage(err, 'Could not place your order.'))
      qc.invalidateQueries({ queryKey: ['products'] })
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1>Checkout</h1>
          <p className="muted">Pay on delivery. We will call to confirm your order.</p>
          {isGuest && (
            <p className="muted small" style={{ marginTop: 4 }}>
              Checking out as a guest. <Link to="/login?next=/checkout">Sign in</Link> to keep this order in your account.
            </p>
          )}
        </div>
      </div>
      <div className="two-col">
        <form className="card stack" onSubmit={handleSubmit} noValidate>
          {FIELDS.map((f) => {
            const err = errors[f.key]
            const common = {
              id: f.key, name: f.key, className: `input${err ? ' invalid' : ''}`, value: form[f.key],
              autoComplete: f.autoComplete, required: true, 'aria-invalid': !!err,
              'aria-describedby': err ? `${f.key}-error` : undefined,
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                const value = e.target.value
                setForm((prev) => ({ ...prev, [f.key]: value }))
                if (err) setErrors((prev) => ({ ...prev, [f.key]: undefined }))
              },
            }
            return (
              <div className="field" key={f.key}>
                <label htmlFor={f.key}>{f.label} *</label>
                {f.multiline ? <textarea rows={3} {...common} /> : <input type={f.type} {...common} />}
                {err && <span className="error-text" id={`${f.key}-error`}>{err}</span>}
              </div>
            )
          })}
          {serverError && <div className="alert" role="alert">{serverError} <Link to="/cart">Review cart</Link></div>}
          <button type="submit" className="btn accent block" disabled={submitting}>
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </form>
        <OrderSummary lines={items.map((i) => ({ price: i.product.price, quantity: i.quantity }))}>
          <div className="list" style={{ gap: 6 }}>
            {items.map((i) => (
              <div className="spread small" key={i.product.id}>
                <span>{i.quantity} × {i.product.name}</span>
              </div>
            ))}
          </div>
        </OrderSummary>
      </div>
    </div>
  )
}
