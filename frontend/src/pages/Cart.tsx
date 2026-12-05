import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchProducts } from '../api/client'
import { useCartStore } from '../store/cart'
import ProductImage from '../components/ProductImage'
import QtyInput from '../components/QtyInput'
import OrderSummary from '../components/OrderSummary'
import { formatPrice } from '../lib/pricing'

export default function Cart() {
  const { items, updateQty, removeItem, syncProducts } = useCartStore()

  // Keep cart prices and stock limits in line with what the shop has now.
  const { data: latest } = useQuery({ queryKey: ['products', 'list', {}], queryFn: () => fetchProducts() })
  useEffect(() => { if (latest) syncProducts(latest) }, [latest, syncProducts])

  if (items.length === 0) {
    return (
      <div className="container narrow">
        <div className="card empty">
          <h1 style={{ marginBottom: 10 }}>Your cart is empty</h1>
          <p className="muted">Find a device you like and add it here.</p>
          <Link className="btn" to="/">Browse devices</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="page-head"><h1>Your cart</h1></div>
      <div className="two-col">
        <div className="list">
          {items.map(({ product, quantity }) => (
            <div className="line" key={product.id} data-testid="cart-line">
              <div className="mini"><ProductImage photo={product.photo} alt={product.name} /></div>
              <div>
                <Link to={`/product/${product.id}`} style={{ fontWeight: 700, textDecoration: 'none' }}>{product.name}</Link>
                <div className="muted small">Grade {product.grade} · {formatPrice(product.price)} each · {product.stock} in stock</div>
              </div>
              <QtyInput value={quantity} max={product.stock} onChange={(n) => updateQty(product.id, n)} />
              <strong className="line-total" style={{ minWidth: 120, textAlign: 'right' }}>{formatPrice(product.price * quantity)}</strong>
              <button className="btn danger sm" onClick={() => removeItem(product.id)} aria-label={`Remove ${product.name}`}>Remove</button>
            </div>
          ))}
        </div>
        <OrderSummary lines={items.map((i) => ({ price: i.product.price, quantity: i.quantity }))}>
          <Link className="btn block accent" to="/checkout">Checkout</Link>
          <Link className="btn block ghost" to="/">Continue shopping</Link>
        </OrderSummary>
      </div>
    </div>
  )
}
