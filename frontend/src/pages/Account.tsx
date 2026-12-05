import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { errorMessage, fetchMyOrders } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import OrderProgress from '../components/OrderProgress'
import { formatPrice } from '../lib/pricing'

export default function Account() {
  const { user } = useAuth()
  const { data: orders = [], isLoading, isError, error } = useQuery({ queryKey: ['my-orders'], queryFn: fetchMyOrders })

  return (
    <div className="container narrow">
      <div className="page-head">
        <div>
          <h1>Your orders</h1>
          <p className="muted">Signed in as {user?.email}. Orders you place while signed in show up here.</p>
        </div>
      </div>

      {isLoading && <p className="muted">Loading your orders…</p>}
      {isError && <div className="alert">{errorMessage(error)}</div>}
      {!isLoading && !isError && orders.length === 0 && (
        <div className="card empty">
          <p className="muted">You have not ordered anything yet.</p>
          <Link className="btn" to="/">Browse devices</Link>
        </div>
      )}

      <div className="list">
        {orders.map((o) => (
          <article className="card my-order" key={o.id} data-testid="my-order">
            <div className="spread">
              <Link to={`/order/${o.order_code}`} className="order-code">{o.order_code}</Link>
              <strong className="figure">{formatPrice(o.total)}</strong>
            </div>
            <p className="muted small">
              {new Date(o.created_at).toLocaleDateString('vi-VN')}, {o.items.map((i) => `${i.quantity} × ${i.product_name}`).join(', ')}
            </p>
            <OrderProgress status={o.status} />
          </article>
        ))}
      </div>
    </div>
  )
}
