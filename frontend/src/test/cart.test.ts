import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore } from '../store/cart'
import type { Product } from '../api/client'

const mockProduct: Product = {
  id: 1, name: 'Test Phone', category: 'Phone', grade: 'A',
  battery: 90, price: 10000000, stock: 5,
}

beforeEach(() => {
  useCartStore.setState({ items: [] })
})

describe('cart store', () => {
  it('adds item', () => {
    useCartStore.getState().addItem(mockProduct)
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].quantity).toBe(1)
  })

  it('increments quantity on duplicate add', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().addItem(mockProduct, 2)
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].quantity).toBe(3)
  })

  it('removes item', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().removeItem(1)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('updates quantity', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().updateQty(1, 4)
    expect(useCartStore.getState().items[0].quantity).toBe(4)
  })

  it('removes item when qty set to 0', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().updateQty(1, 0)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('counts total items', () => {
    useCartStore.getState().addItem(mockProduct, 3)
    expect(useCartStore.getState().totalCount()).toBe(3)
  })

  it('clears cart', () => {
    useCartStore.getState().addItem(mockProduct, 2)
    useCartStore.getState().clear()
    expect(useCartStore.getState().items).toHaveLength(0)
  })
})
