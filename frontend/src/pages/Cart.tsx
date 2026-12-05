import { Link, useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cart'
import { formatPrice, SHIPPING_FEE } from '../api/client'

export default function Cart() {
  const { items, updateQty, removeItem } = useCartStore()
  const navigate = useNavigate()

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const total = subtotal + SHIPPING_FEE

  if (items.length === 0) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <p style={{ color: '#888', fontSize: 18 }}>Giỏ hàng trống.</p>
        <Link to="/" style={{ color: '#3b82f6' }}>← Tiếp tục mua hàng</Link>
      </div>
    )
  }

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 20 }}>Giỏ hàng</h1>
      <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        {items.map((item) => (
          <div key={item.product.id} style={{
            display: 'grid', gridTemplateColumns: '1fr auto auto auto',
            alignItems: 'center', gap: 16, padding: '16px 20px',
            borderBottom: '1px solid #f0f4f5',
          }}>
            <div>
              <div style={{ fontWeight: 600 }}>{item.product.name}</div>
              <div style={{ color: '#888', fontSize: 13 }}>Grade {item.product.grade} · {item.product.battery}% pin</div>
              <div style={{ color: '#04232E', fontWeight: 600, marginTop: 4 }}>{formatPrice(item.product.price)}</div>
            </div>
            <input
              type="number" min={1} max={item.product.stock} value={item.quantity}
              onChange={(e) => updateQty(item.product.id, +e.target.value)}
              style={{ width: 60, padding: '6px', borderRadius: 6, border: '1px solid #ccc', textAlign: 'center' }}
            />
            <div style={{ fontWeight: 600, minWidth: 110, textAlign: 'right' }}>
              {formatPrice(item.product.price * item.quantity)}
            </div>
            <button onClick={() => removeItem(item.product.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 18 }}>
              ✕
            </button>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20, background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span>Tạm tính</span><span>{formatPrice(subtotal)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: '#888' }}>
          <span>Phí ship</span><span>{formatPrice(SHIPPING_FEE)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18, borderTop: '1px solid #eee', paddingTop: 12 }}>
          <span>Tổng cộng</span><span>{formatPrice(total)}</span>
        </div>
        <button onClick={() => navigate('/checkout')}
          style={{
            marginTop: 16, width: '100%', background: '#04232E', color: '#fff',
            border: 'none', borderRadius: 8, padding: '14px', fontSize: 16,
            fontWeight: 600, cursor: 'pointer',
          }}>
          Tiến hành đặt hàng →
        </button>
      </div>
    </div>
  )
}
