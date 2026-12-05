import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api, { errorMessage, fetchOrders, type Order } from '../api/client'
import AdminNav from '../components/AdminNav'
import { StatusBadge } from '../components/Badges'
import { NEXT_STATUSES, ORDER_STATUSES, type OrderStatus } from '../lib/catalog'
import { formatPrice } from '../lib/pricing'

export default function AdminOrders() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState<OrderStatus | ''>('')
  const [open, setOpen] = useState<number | null>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const { data: orders = [], isLoading, isError, error } = useQuery({ queryKey: ['orders', 'list'], queryFn: fetchOrders })
  const shown = filter ? orders.filter((o) => o.status === filter) : orders

  const setStatus = async (order: Order, status: OrderStatus) => {
    if (status === 'Cancelled' && !confirm(`Cancel order ${order.order_code}? Its items go back into stock.`)) return
    setBusy(order.id)
    setActionError(null)
    try {
      await api.patch(`/orders/${order.id}/status`, { status })
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['orders'] }),
        qc.invalidateQueries({ queryKey: ['products'] }),
        qc.invalidateQueries({ queryKey: ['overview'] }),
      ])
    } catch (err) {
      setActionError(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="container">
      <div className="page-head"><h1>Admin</h1></div>
      <AdminNav />
      <div className="spread" style={{ marginBottom: 16 }}>
        <h2>Orders ({shown.length})</h2>
        <select className="input" style={{ width: 200 }} aria-label="Filter by status" value={filter}
          onChange={(e) => setFilter(e.target.value as OrderStatus | '')}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {isLoading && <p className="muted">Loading…</p>}
      {isError && <div className="alert">{errorMessage(error)}</div>}
      {actionError && <div className="alert" role="alert" style={{ marginBottom: 12 }}>{actionError}</div>}
      {!isLoading && shown.length === 0 && <div className="card empty"><p className="muted">No orders yet.</p></div>}

      <div className="list">
        {shown.map((o) => {
          const expanded = open === o.id
          const next = NEXT_STATUSES[o.status] ?? []
          return (
            <div className="card order-card" key={o.id} data-testid="order-card">
              <div className="order-head" onClick={() => setOpen(expanded ? null : o.id)}>
                <div className="row">
                  <span className="order-code">{o.order_code}</span>
                  <StatusBadge status={o.status} />
                  <span className="muted small">{new Date(o.created_at).toLocaleString('vi-VN')}</span>
                </div>
                <div className="row">
                  <span className="muted small">{o.customer_name}</span>
                  <strong>{formatPrice(o.total)}</strong>
                  <button className="btn sm ghost" aria-expanded={expanded} onClick={(e) => { e.stopPropagation(); setOpen(expanded ? null : o.id) }}>
                    {expanded ? 'Hide' : 'Details'}
                  </button>
                </div>
              </div>

              {expanded && (
                <>
                  <div className="specs">
                    <div className="tile small">
                      <div className="muted" style={{ fontWeight: 600 }}>Customer</div>
                      <div>{o.customer_name}</div>
                      <div>{o.customer_phone}</div>
                      <div>{o.customer_email}</div>
                    </div>
                    <div className="tile small">
                      <div className="muted" style={{ fontWeight: 600 }}>Deliver to</div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{o.customer_address}</div>
                    </div>
                  </div>
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Device</th><th className="num">Qty</th><th className="num">Unit price</th><th className="num">Line total</th></tr></thead>
                      <tbody>
                        {o.items.map((i) => (
                          <tr key={i.id}>
                            <td>{i.product_name}</td>
                            <td className="num">{i.quantity}</td>
                            <td className="num">{formatPrice(i.unit_price)}</td>
                            <td className="num">{formatPrice(i.unit_price * i.quantity)}</td>
                          </tr>
                        ))}
                        <tr><td colSpan={3} className="num muted">Shipping</td><td className="num">{formatPrice(o.shipping_fee)}</td></tr>
                        <tr><td colSpan={3} className="num"><strong>Total</strong></td><td className="num"><strong>{formatPrice(o.total)}</strong></td></tr>
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {next.length > 0 ? (
                <div className="status-actions">
                  {next.map((s) => (
                    <button key={s} className={`btn sm ${s === 'Cancelled' ? 'danger' : ''}`} disabled={busy === o.id}
                      onClick={() => setStatus(o, s)}>
                      {s === 'Cancelled' ? 'Cancel order' : `Mark as ${s}`}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="muted small">This order is {o.status.toLowerCase()} — no further changes.</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
