import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api, { formatPrice } from '../api/client'

interface Overview {
  revenue: number
  order_count: number
  low_stock_products: { id: number; name: string; stock: number }[]
}

export default function AdminOverview() {
  const { data, isLoading } = useQuery<Overview>({
    queryKey: ['admin-overview'],
    queryFn: () => api.get('/admin/overview').then((r) => r.data),
  })

  if (isLoading) return <div style={{ padding: 24 }}>Loading...</div>
  if (!data) return null

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 20 }}>Tổng quan</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        <Stat label="Doanh thu" value={formatPrice(data.revenue)} />
        <Stat label="Số đơn hàng" value={String(data.order_count)} />
        <Stat label="Sắp hết hàng" value={String(data.low_stock_products.length)} color="#f59e0b" />
      </div>

      {data.low_stock_products.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h2 style={{ marginBottom: 14, fontSize: 16 }}>Thiết bị sắp hết (stock ≤ 3)</h2>
          {data.low_stock_products.map((p) => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f4f5' }}>
              <span>{p.name}</span>
              <span style={{ fontWeight: 600, color: p.stock === 0 ? '#ef4444' : '#f59e0b' }}>
                {p.stock === 0 ? 'Sold out' : `Còn ${p.stock}`}
              </span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
        <Link to="/admin/products" style={linkBtn}>Quản lý sản phẩm →</Link>
        <Link to="/admin/orders" style={linkBtn}>Quản lý đơn hàng →</Link>
      </div>
    </div>
  )
}

function Stat({ label, value, color = '#04232E' }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', textAlign: 'center' }}>
      <div style={{ color: '#888', fontSize: 13, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color }}>{value}</div>
    </div>
  )
}

const linkBtn: React.CSSProperties = {
  display: 'inline-block', background: '#04232E', color: '#fff',
  textDecoration: 'none', borderRadius: 7, padding: '10px 18px', fontWeight: 600,
}
