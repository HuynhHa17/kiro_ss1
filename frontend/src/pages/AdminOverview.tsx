import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { errorMessage, fetchOverview } from '../api/client'
import AdminNav from '../components/AdminNav'
import { SoldOutBadge, StatusBadge } from '../components/Badges'
import { ORDER_STATUSES } from '../lib/catalog'
import { formatPrice } from '../lib/pricing'
import { LOW_STOCK_THRESHOLD, isSoldOut } from '../lib/stock'

export default function AdminOverview() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ['overview'], queryFn: fetchOverview })

  return (
    <div className="container">
      <div className="page-head"><h1>Admin</h1></div>
      <AdminNav />
      {isLoading && <p className="muted">Loading…</p>}
      {isError && <div className="alert">{errorMessage(error)}</div>}
      {data && (
        <>
          <div className="stats">
            <div className="card stat">
              <div className="label">Revenue</div>
              <div className="value" data-testid="revenue">{formatPrice(data.revenue)}</div>
              <div className="muted small">Excludes cancelled orders</div>
            </div>
            <div className="card stat">
              <div className="label">Orders</div>
              <div className="value" data-testid="order-count">{data.order_count}</div>
              <div className="row small" style={{ gap: 6, marginTop: 6 }}>
                {ORDER_STATUSES.filter((s) => data.orders_by_status[s]).map((s) => (
                  <span key={s} className="row" style={{ gap: 4 }}><StatusBadge status={s} /> {data.orders_by_status[s]}</span>
                ))}
              </div>
            </div>
            <div className="card stat">
              <div className="label">Running low</div>
              <div className="value" style={{ color: data.low_stock_products.length ? 'var(--warn)' : undefined }}>
                {data.low_stock_products.length}
              </div>
              <div className="muted small">Devices with stock ≤ {LOW_STOCK_THRESHOLD}</div>
            </div>
          </div>

          <div className="card flush">
            <div style={{ padding: '18px 20px' }} className="spread">
              <h2>Running low (stock ≤ {LOW_STOCK_THRESHOLD})</h2>
              <Link className="btn sm ghost" to="/admin/products">Manage products</Link>
            </div>
            {data.low_stock_products.length === 0 ? (
              <p className="muted" style={{ padding: '0 20px 20px' }}>All devices are well stocked.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Device</th><th>Grade</th><th className="num">Stock</th></tr></thead>
                  <tbody>
                    {data.low_stock_products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.grade}</td>
                        <td className="num">{isSoldOut(p.stock) ? <SoldOutBadge /> : <strong style={{ color: 'var(--warn)' }}>{p.stock}</strong>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
