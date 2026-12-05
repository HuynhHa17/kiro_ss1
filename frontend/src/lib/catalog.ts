export const CATEGORIES = ['Laptop', 'Phone', 'Tablet', 'Accessory'] as const
export const GRADES = ['A', 'B', 'C', 'Parts'] as const
export const ORDER_STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled'] as const

export type Category = (typeof CATEGORIES)[number]
export type Grade = (typeof GRADES)[number]
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const GRADE_INFO: Record<Grade, { label: string; meaning: string; tone: string }> = {
  A: { label: 'Like new', meaning: 'No visible marks. Fully tested, works like new.', tone: 'var(--ok)' },
  B: { label: 'Light wear', meaning: 'Light scratches you notice up close. Fully working.', tone: 'var(--info)' },
  C: { label: 'Visible wear', meaning: 'Clear scratches or dents. Fully working.', tone: 'var(--warn)' },
  Parts: { label: 'For parts', meaning: 'Not fully working. Sold for repair or spare parts.', tone: 'var(--danger)' },
}

export const STATUS_TONE: Record<OrderStatus, string> = {
  New: 'var(--info)',
  Shipping: 'var(--warn)',
  Completed: 'var(--ok)',
  Cancelled: 'var(--danger)',
}

/** Mirrors the backend rules: Completed and Cancelled are final. */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  New: ['Shipping', 'Cancelled'],
  Shipping: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
}

export const gradeInfo = (g: string) => GRADE_INFO[g as Grade] ?? { label: g, meaning: '', tone: 'var(--muted)' }
