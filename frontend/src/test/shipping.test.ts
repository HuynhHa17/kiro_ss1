import { describe, it, expect } from 'vitest'
import { SHIPPING_FEE } from '../api/client'

describe('shipping fee', () => {
  it('is 30000 VND', () => {
    expect(SHIPPING_FEE).toBe(30000)
  })

  it('total = subtotal + shipping', () => {
    const price = 10_000_000
    const qty = 2
    const subtotal = price * qty
    const total = subtotal + SHIPPING_FEE
    expect(total).toBe(20_030_000)
  })
})
