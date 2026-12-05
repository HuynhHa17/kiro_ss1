import { calcTotals, formatPrice, type PricedLine } from '../lib/pricing'

export default function OrderSummary({ lines, children }: { lines: PricedLine[]; children?: React.ReactNode }) {
  const { subtotal, shipping, total } = calcTotals(lines)
  const count = lines.reduce((n, l) => n + l.quantity, 0)
  return (
    <div className="card summary">
      <h2>Order summary</h2>
      <div className="spread"><span className="muted">Subtotal ({count} item{count === 1 ? '' : 's'})</span><span data-testid="subtotal">{formatPrice(subtotal)}</span></div>
      <div className="spread"><span className="muted">Shipping</span><span data-testid="shipping">{formatPrice(shipping)}</span></div>
      <div className="spread total"><span>Total</span><span data-testid="total">{formatPrice(total)}</span></div>
      {children}
    </div>
  )
}
