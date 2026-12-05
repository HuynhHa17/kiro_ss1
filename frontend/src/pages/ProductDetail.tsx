import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchProduct } from '../api/client'
import { useCartStore } from '../store/cart'
import { SoldOutBadge } from '../components/Badges'
import GradeStamp from '../components/GradeStamp'
import BatteryBar from '../components/BatteryBar'
import ProductImage from '../components/ProductImage'
import QtyInput from '../components/QtyInput'
import { gradeInfo } from '../lib/catalog'
import { formatPrice } from '../lib/pricing'
import { isSoldOut, remainingToAdd } from '../lib/stock'

export default function ProductDetail() {
  const { id = '' } = useParams()
  const addItem = useCartStore((s) => s.addItem)
  const inCart = useCartStore((s) => s.items.find((i) => String(i.product.id) === id)?.quantity ?? 0)
  const [qty, setQty] = useState(1)
  const [message, setMessage] = useState<string | null>(null)

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: () => fetchProduct(id),
    retry: false,
  })

  if (isLoading) return <div className="container"><p className="muted">Loading…</p></div>
  if (isError || !product) {
    return (
      <div className="container narrow">
        <div className="card empty">
          <p className="muted">This device could not be found.</p>
          <Link className="btn" to="/">Back to store</Link>
        </div>
      </div>
    )
  }

  const soldOut = isSoldOut(product.stock)
  const canAdd = remainingToAdd(product.stock, inCart)
  const grade = gradeInfo(product.grade)
  const effectiveQty = Math.min(qty, Math.max(canAdd, 1))

  const handleAdd = () => {
    const added = addItem(product, effectiveQty)
    setMessage(added > 0 ? `Added ${added} to your cart.` : 'You already have all available units in your cart.')
    setQty(1)
  }

  return (
    <div className="container">
      <Link to="/" className="back-link">Back to all devices</Link>
      <div className="detail" style={{ marginTop: 14 }}>
        <div className="photo">
          <ProductImage photo={product.photo} alt={product.name} />
        </div>

        <div className="detail-info stack">
          <div className="stack" style={{ gap: 8 }}>
            <span className="muted small">{product.category}</span>
            <h1>{product.name}</h1>
            {soldOut && <div><SoldOutBadge /></div>}
          </div>

          <div className="price">{formatPrice(product.price)}</div>

          <section className="report" aria-label="Inspection report">
            <div className="report-row">
              <GradeStamp grade={product.grade} size="lg" />
              <div>
                <strong>Grade {product.grade}: {grade.label}</strong>
                <p className="muted small">{grade.meaning}</p>
              </div>
            </div>
            <div className="report-row">
              <span className="report-key">Battery health</span>
              <BatteryBar pct={product.battery} large />
            </div>
            <div className="report-row">
              <span className="report-key">In stock</span>
              <strong data-testid="stock">{soldOut ? 'Sold out' : `${product.stock} available`}</strong>
            </div>
          </section>

          {product.description && <p className="muted">{product.description}</p>}

          {!soldOut && (
            <div className="row">
              <QtyInput value={effectiveQty} max={Math.max(canAdd, 1)} onChange={setQty} />
              <button className="btn accent" onClick={handleAdd} disabled={canAdd === 0}>
                Add to cart
              </button>
            </div>
          )}
          {inCart > 0 && <p className="small muted">{inCart} in your cart. <Link to="/cart">View cart</Link></p>}
          {message && <p className="small" role="status" style={{ fontWeight: 600 }}>{message}</p>}
        </div>
      </div>
    </div>
  )
}
