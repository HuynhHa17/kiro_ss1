export const LOW_STOCK_THRESHOLD = 3

export const isSoldOut = (stock: number) => stock <= 0

export const isLowStock = (stock: number) => stock > 0 && stock <= LOW_STOCK_THRESHOLD

/** Clamp a requested quantity to [1, stock]; returns 0 when nothing is available. */
export function clampQty(requested: number, stock: number): number {
  if (stock <= 0) return 0
  if (!Number.isFinite(requested)) return 1
  return Math.min(Math.max(1, Math.floor(requested)), stock)
}

/** How many more units can be added given what is already in the cart. */
export function remainingToAdd(stock: number, inCart: number): number {
  return Math.max(0, stock - inCart)
}
