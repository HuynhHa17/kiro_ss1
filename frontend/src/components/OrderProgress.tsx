import type { OrderStatus } from '../lib/catalog'

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'New', label: 'Placed' },
  { status: 'Shipping', label: 'On the way' },
  { status: 'Completed', label: 'Delivered' },
]

/** Where an order is in New → Shipping → Completed. Cancelled orders say so instead. */
export default function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'Cancelled') {
    return <p className="progress-cancelled">Cancelled. Nothing will be delivered or charged.</p>
  }
  const reached = STEPS.findIndex((s) => s.status === status)
  return (
    <ol className="progress" aria-label="Order progress">
      {STEPS.map((s, i) => (
        <li key={s.status} className={i <= reached ? 'done' : ''} aria-current={i === reached ? 'step' : undefined}>
          <span className="dot" aria-hidden />
          {s.label}
        </li>
      ))}
    </ol>
  )
}
