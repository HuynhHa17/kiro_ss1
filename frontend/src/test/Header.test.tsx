import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import Header from '../components/Header'
import { useCartStore } from '../store/cart'

beforeEach(() => useCartStore.setState({ items: [] }))

describe('Header', () => {
  it('always shows the cart item count and updates it', () => {
    render(<MemoryRouter><Header /></MemoryRouter>)
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0')
    act(() => {
      useCartStore.getState().addItem({ id: 1, name: 'P', category: 'Phone', grade: 'A', battery: 90, price: 1, stock: 5 }, 3)
    })
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3')
  })
})
