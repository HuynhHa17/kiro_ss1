import { describe, expect, it } from 'vitest'
import { validateCheckout, validateProduct } from '../lib/validation'

const good = {
  customer_name: 'Nguyen Van A', customer_phone: '0901 234 567',
  customer_email: 'a@example.com', customer_address: '1 Le Loi, HCM',
}

describe('checkout validation', () => {
  it('accepts a complete form', () => {
    expect(validateCheckout(good)).toEqual({})
  })

  it('requires every field', () => {
    const e = validateCheckout({ customer_name: ' ', customer_phone: '', customer_email: '', customer_address: '' })
    expect(Object.keys(e).sort()).toEqual(['customer_address', 'customer_email', 'customer_name', 'customer_phone'])
  })

  it('rejects a bad email and phone', () => {
    const e = validateCheckout({ ...good, customer_email: 'nope', customer_phone: 'abc' })
    expect(e.customer_email).toBeTruthy()
    expect(e.customer_phone).toBeTruthy()
  })
})

describe('product validation', () => {
  const base = { name: 'X', category: 'Phone', grade: 'A', battery: '90', price: '1000', stock: '0', description: '', photo: '' }

  it('accepts a valid product with stock 0', () => {
    expect(validateProduct(base)).toEqual({})
  })

  it('rejects out-of-range numbers and blank name', () => {
    const e = validateProduct({ ...base, name: '', battery: '101', price: '-5', stock: '1.5' })
    expect(Object.keys(e).sort()).toEqual(['battery', 'name', 'price', 'stock'])
  })
})
