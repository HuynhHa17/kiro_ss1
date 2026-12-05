import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchOrderByCode } from '../api/client'
import { formatPrice } from '../lib/pricing'
import { StatusBadge } from '../components/Badges'

export default function Confirmation() {
  const { code = '' } = useParams()
  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['orders', 'code', code],
    queryFn: () => fetchOrderByCode(code),
    retry: false,
  })

  if (isLoading) return <div className="container narrow"><p className="muted">Loading your order…</p></div>
  if (isError || !order) {
    return (
      <div className="container narrow">
        <div className="card empty">
          <p className="muted">We could not find order {code}.</p>
          <Link className="btn" to="/">Back to store</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container narrow">
      <div className="card stack" style={{ textAlign: 'center', gap: 18 }}>
        <div className="check" aria-hidden>✓</div>
        <h1>Thank you, your order is placed</h1>
        <p className="muted">We will contact {order.customer_name} at {order.customer_phone} to confirm delivery.</p>
        <div className="tile">
          <div className="muted small" style={{ fontWeight: 600 }}>Order code</div>
          <div className="confirm-code" data-testid="order-code">{order.order_code}</div>
          <div style={{ marginTop: 6 }}><StatusBadge status={order.status} /></div>
        </div>
        <div className="list" style={{ textAlign: 'left', gap: 8 }}>
          {order.items.map((i) => (
            <div className="spread" key={i.id}>
              <span>{i.quantity} × {i.product_name}</span>
              <span>{formatPrice(i.unit_price * i.quantity)}</span>
            </div>
          ))}
          <div className="spread muted"><span>Shipping</span><span>{formatPrice(order.shipping_fee)}</span></div>
          <div className="spread total tile" style={{ fontWeight: 800 }}><span>Total</span><span>{formatPrice(order.total)}</span></div>
        </div>
        <Link className="btn" to="/">Continue shopping</Link>
      </div>
    </div>
  )
}
