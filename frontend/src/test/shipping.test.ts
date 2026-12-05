import { describe, expect, it } from 'vitest'
import { SHIPPING_FEE, calcShipping, calcSubtotal, calcTotals, formatPrice } from '../lib/pricing'

describe('shipping', () => {
  it('is a flat 30,000 VND per order', () => {
    expect(SHIPPING_FEE).toBe(30_000)
    expect(calcShipping([{ price: 1_000, quantity: 1 }])).toBe(30_000)
  })

  it('is charged once, no matter how many items', () => {
    const lines = [{ price: 10_000_000, quantity: 3 }, { price: 500_000, quantity: 2 }]
    expect(calcShipping(lines)).toBe(SHIPPING_FEE)
  })

  it('is zero for an empty cart', () => {
    expect(calcShipping([])).toBe(0)
    expect(calcTotals([])).toEqual({ subtotal: 0, shipping: 0, total: 0 })
  })
})

describe('totals', () => {
  it('subtotal sums price × quantity', () => {
    expect(calcSubtotal([{ price: 10_000_000, quantity: 2 }, { price: 1_500_000, quantity: 1 }])).toBe(21_500_000)
  })

  it('total = subtotal + shipping', () => {
    expect(calcTotals([{ price: 10_000_000, quantity: 2 }])).toEqual({
      subtotal: 20_000_000, shipping: 30_000, total: 20_030_000,
    })
  })

  it('formats VND without decimals', () => {
    expect(formatPrice(18_500_000).replace(/\s/g, ' ')).toMatch(/18\.500\.000/)
  })
})
