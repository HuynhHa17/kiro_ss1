import { useQuery, useQueryClient } from '@tanstack/react-query'
import api, { Order, formatPrice } from '../api/client'

const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled']
const STATUS_COLORS: Record<string, string> = {
  New: '#3b82f6', Shipping: '#f59e0b', Completed: '#22c55e', Cancelled: '#ef4444',
}

export default function AdminOrders() {
  const qc = useQueryClient()

  const { data: orderList = [], isLoading } = useQuery<Order[]>({
    queryKey: ['orders'],
    queryFn: () => api.get('/orders').then((r) => r.data),
  })

  const setStatus = async (id: number, status: string) => {
    await api.patch(`/orders/${id}/status`, { status })
    qc.invalidateQueries({ queryKey: ['orders'] })
    qc.invalidateQueries({ queryKey: ['products'] })
  }

  if (isLoading) return <div style={{ padding: 24 }}>Loading...</div>

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 20 }}>Quản lý đơn hàng</h1>

      {orderList.length === 0 && <p style={{ color: '#888' }}>Chưa có đơn hàng nào.</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {orderList.map((o) => (
          <div key={o.id} style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{o.order_code}</span>
                <span style={{ color: '#888', fontSize: 13, marginLeft: 12 }}>
                  {new Date(o.created_at).toLocaleString('vi-VN')}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{
                  background: STATUS_COLORS[o.status] ?? '#888',
                  color: '#fff', borderRadius: 5, padding: '3px 10px', fontSize: 13, fontWeight: 600,
                }}>{o.status}</span>
                <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}
                  style={{ padding: '5px 8px', borderRadius: 5, border: '1px solid #ccc', fontSize: 13 }}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div style={{ color: '#555', fontSize: 14, marginBottom: 10 }}>
              <strong>{o.customer_name}</strong> · {o.customer_phone} · {o.customer_email}<br />
              {o.customer_address}
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#F0F4F5' }}>
                  <th style={{ padding: '6px 10px', textAlign: 'left' }}>Sản phẩm</th>
                  <th style={{ padding: '6px 10px', textAlign: 'center' }}>SL</th>
                  <th style={{ padding: '6px 10px', textAlign: 'right' }}>Đơn giá</th>
                  <th style={{ padding: '6px 10px', textAlign: 'right' }}>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {o.items.map((item) => (
                  <tr key={item.id} style={{ borderTop: '1px solid #f0f4f5' }}>
                    <td style={{ padding: '8px 10px' }}>{item.product_name}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatPrice(item.unit_price)}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatPrice(item.unit_price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 20, marginTop: 10, paddingTop: 10, borderTop: '1px solid #eee' }}>
              <span style={{ color: '#888' }}>Ship: {formatPrice(o.shipping_fee)}</span>
              <span style={{ fontWeight: 700 }}>Tổng: {formatPrice(o.total)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
