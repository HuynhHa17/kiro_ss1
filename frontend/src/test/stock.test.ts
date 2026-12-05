import { describe, expect, it } from 'vitest'
import { clampQty, isLowStock, isSoldOut, remainingToAdd } from '../lib/stock'

describe('stock helpers', () => {
  it('sold out at zero', () => {
    expect(isSoldOut(0)).toBe(true)
    expect(isSoldOut(1)).toBe(false)
  })

  it('low stock is 1..3, not sold out', () => {
    expect([0, 1, 3, 4].map(isLowStock)).toEqual([false, true, true, false])
  })

  it('clamps quantity to [1, stock]', () => {
    expect(clampQty(5, 3)).toBe(3)
    expect(clampQty(0, 3)).toBe(1)
    expect(clampQty(-2, 3)).toBe(1)
    expect(clampQty(2.7, 3)).toBe(2)
    expect(clampQty(NaN, 3)).toBe(1)
    expect(clampQty(1, 0)).toBe(0)
  })

  it('remaining to add accounts for the cart', () => {
    expect(remainingToAdd(5, 2)).toBe(3)
    expect(remainingToAdd(2, 2)).toBe(0)
    expect(remainingToAdd(1, 3)).toBe(0)
  })
})
