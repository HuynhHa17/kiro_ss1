import { useLocation, Link } from 'react-router-dom'
import { formatPrice } from '../api/client'

export default function Confirmation() {
  const { state } = useLocation()

  if (!state?.order_code) {
    return <div style={{ padding: 48, textAlign: 'center' }}>
      <p>Không tìm thấy đơn hàng.</p>
      <Link to="/">← Về trang chủ</Link>
    </div>
  }

  return (
    <div style={{ padding: 48, textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
      <h1 style={{ color: '#22c55e', marginBottom: 8 }}>Đặt hàng thành công!</h1>
      <p style={{ color: '#555', marginBottom: 20 }}>Chúng tôi sẽ liên hệ bạn sớm nhất để xác nhận đơn hàng.</p>
      <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: 24 }}>
        <div style={{ color: '#888', marginBottom: 4 }}>Mã đơn hàng</div>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 2, color: '#04232E' }}>{state.order_code}</div>
        <div style={{ marginTop: 12, color: '#888' }}>Tổng thanh toán</div>
        <div style={{ fontSize: 20, fontWeight: 600 }}>{formatPrice(state.total)}</div>
      </div>
      <Link to="/" style={{
        display: 'inline-block', background: '#04232E', color: '#fff',
        textDecoration: 'none', borderRadius: 8, padding: '12px 28px', fontWeight: 600,
      }}>
        ← Tiếp tục mua hàng
      </Link>
    </div>
  )
}
