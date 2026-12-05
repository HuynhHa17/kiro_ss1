import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api, { Product, formatPrice } from '../api/client'
import { useCartStore } from '../store/cart'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const addItem = useCartStore((s) => s.addItem)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ['product', id],
    queryFn: () => api.get(`/products/${id}`).then((r) => r.data),
  })

  if (isLoading) return <div style={{ padding: 24 }}>Loading...</div>
  if (!product) return <div style={{ padding: 24 }}>Không tìm thấy sản phẩm.</div>

  const handleAdd = () => {
    addItem(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: 16, background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6', fontSize: 15 }}>
        ← Quay lại
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, background: '#fff', borderRadius: 10, padding: 28, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <div style={{ background: '#F0F4F5', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 280 }}>
          {product.photo
            ? <img src={`/images/${product.photo}`} alt={product.name} style={{ maxHeight: 280, maxWidth: '100%', objectFit: 'contain' }} />
            : <span style={{ fontSize: 80 }}>📱</span>}
        </div>
        <div>
          <h1 style={{ fontSize: 22, marginBottom: 12 }}>{product.name}</h1>
          <div style={{ marginBottom: 10 }}><GradeBadge grade={product.grade} /></div>
          <div style={{ marginBottom: 10 }}><BatteryBar pct={product.battery} /></div>
          <p style={{ color: '#555', marginBottom: 16, lineHeight: 1.6 }}>{product.description}</p>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#04232E', marginBottom: 8 }}>{formatPrice(product.price)}</div>
          <div style={{ color: '#888', marginBottom: 16, fontSize: 14 }}>
            {product.stock > 0 ? `Còn ${product.stock} chiếc` : <span style={{ color: '#ef4444', fontWeight: 600 }}>Sold out</span>}
          </div>

          {product.stock > 0 && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
              <label style={{ fontSize: 14 }}>Số lượng:</label>
              <input
                type="number" min={1} max={product.stock} value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(product.stock, +e.target.value)))}
                style={{ width: 60, padding: '6px 8px', borderRadius: 6, border: '1px solid #ccc', textAlign: 'center' }}
              />
            </div>
          )}

          <button
            disabled={product.stock === 0}
            onClick={handleAdd}
            style={{
              background: added ? '#22c55e' : '#04232E', color: '#fff',
              border: 'none', borderRadius: 8, padding: '12px 28px',
              fontSize: 15, fontWeight: 600, cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
              opacity: product.stock === 0 ? 0.5 : 1,
              transition: 'background 0.2s',
            }}
          >
            {added ? '✓ Đã thêm vào giỏ' : 'Thêm vào giỏ hàng'}
          </button>
        </div>
      </div>
    </div>
  )
}
