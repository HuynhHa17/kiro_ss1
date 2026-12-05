export const SHIPPING_FEE = 30_000

export interface PricedLine {
  price: number
  quantity: number
}

export function calcSubtotal(lines: PricedLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.quantity, 0)
}

/** Flat shipping per order; an empty cart ships nothing and costs nothing. */
export function calcShipping(lines: PricedLine[]): number {
  return lines.some((l) => l.quantity > 0) ? SHIPPING_FEE : 0
}

export function calcTotals(lines: PricedLine[]) {
  const subtotal = calcSubtotal(lines)
  const shipping = calcShipping(lines)
  return { subtotal, shipping, total: subtotal + shipping }
}

const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })

export const formatPrice = (n: number) => vnd.format(n)
