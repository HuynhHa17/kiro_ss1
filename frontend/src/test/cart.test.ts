import { beforeEach, describe, expect, it } from 'vitest'
import { selectCount, useCartStore } from '../store/cart'
import type { Product } from '../api/client'

const phone: Product = { id: 1, name: 'Test Phone', category: 'Phone', grade: 'A', battery: 90, price: 10_000_000, stock: 5 }
const laptop: Product = { id: 2, name: 'Test Laptop', category: 'Laptop', grade: 'B', battery: 70, price: 15_000_000, stock: 2 }
const cart = () => useCartStore.getState()

beforeEach(() => useCartStore.setState({ items: [] }))

describe('cart store', () => {
  it('adds an item', () => {
    expect(cart().addItem(phone)).toBe(1)
    expect(cart().items).toEqual([{ product: phone, quantity: 1 }])
  })

  it('merges repeat adds', () => {
    cart().addItem(phone)
    cart().addItem(phone, 2)
    expect(cart().items).toHaveLength(1)
    expect(cart().items[0].quantity).toBe(3)
  })

  it('never adds more than stock', () => {
    expect(cart().addItem(laptop, 5)).toBe(2)
    expect(cart().addItem(laptop, 1)).toBe(0)
    expect(cart().items[0].quantity).toBe(2)
  })

  it('does not add a sold-out device', () => {
    expect(cart().addItem({ ...phone, stock: 0 })).toBe(0)
    expect(cart().items).toHaveLength(0)
  })

  it('updates quantity, clamped to stock', () => {
    cart().addItem(phone)
    cart().updateQty(1, 4)
    expect(cart().items[0].quantity).toBe(4)
    cart().updateQty(1, 99)
    expect(cart().items[0].quantity).toBe(5)
  })

  it('removes when quantity set to 0, and via removeItem', () => {
    cart().addItem(phone)
    cart().addItem(laptop)
    cart().updateQty(1, 0)
    expect(cart().items.map((i) => i.product.id)).toEqual([2])
    cart().removeItem(2)
    expect(cart().items).toHaveLength(0)
  })

  it('counts units for the header badge', () => {
    cart().addItem(phone, 3)
    cart().addItem(laptop, 1)
    expect(selectCount(cart())).toBe(4)
  })

  it('syncs to latest stock and price, dropping sold-out lines', () => {
    cart().addItem(phone, 4)
    cart().addItem(laptop, 2)
    cart().syncProducts([{ ...phone, stock: 2, price: 9_000_000 }, { ...laptop, stock: 0 }])
    expect(cart().items).toHaveLength(1)
    expect(cart().items[0].quantity).toBe(2)
    expect(cart().items[0].product.price).toBe(9_000_000)
  })

  it('clears', () => {
    cart().addItem(phone, 2)
    cart().clear()
    expect(cart().items).toHaveLength(0)
  })
})
