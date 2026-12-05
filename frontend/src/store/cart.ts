import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '../api/client'
import { clampQty, remainingToAdd } from '../lib/stock'

export interface CartItem {
  product: Product
  quantity: number
}

interface CartStore {
  items: CartItem[]
  /** Adds up to `qty`, never past stock. Returns how many were actually added. */
  addItem: (product: Product, qty?: number) => number
  removeItem: (productId: number) => void
  updateQty: (productId: number, qty: number) => void
  /** Refresh product snapshots (price/stock) and clamp quantities to current stock. */
  syncProducts: (latest: Product[]) => void
  clear: () => void
}

export const selectCount = (s: { items: CartItem[] }) => s.items.reduce((n, i) => n + i.quantity, 0)

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, qty = 1) => {
        const existing = get().items.find((i) => i.product.id === product.id)
        const inCart = existing?.quantity ?? 0
        const add = Math.min(Math.max(0, Math.floor(qty)), remainingToAdd(product.stock, inCart))
        if (add <= 0) return 0
        set((s) => ({
          items: existing
            ? s.items.map((i) => (i.product.id === product.id ? { product, quantity: i.quantity + add } : i))
            : [...s.items, { product, quantity: add }],
        }))
        return add
      },

      removeItem: (productId) => set((s) => ({ items: s.items.filter((i) => i.product.id !== productId) })),

      updateQty: (productId, qty) => {
        if (qty <= 0) return get().removeItem(productId)
        set((s) => ({
          items: s.items.map((i) =>
            i.product.id === productId ? { ...i, quantity: clampQty(qty, i.product.stock) || i.quantity } : i,
          ),
        }))
      },

      syncProducts: (latest) => {
        const byId = new Map(latest.map((p) => [p.id, p]))
        const items = get().items
        const next = items
          .map((i) => {
            const p = byId.get(i.product.id)
            if (!p) return i
            return { product: p, quantity: Math.min(i.quantity, p.stock) }
          })
          .filter((i) => i.quantity > 0)
        const same = (a: CartItem, b: CartItem) =>
          a.quantity === b.quantity && JSON.stringify(a.product) === JSON.stringify(b.product)
        const changed = next.length !== items.length || next.some((n, k) => !same(n, items[k]))
        if (changed) set({ items: next })
      },

      clear: () => set({ items: [] }),
    }),
    { name: 'cart', version: 1 },
  ),
)
