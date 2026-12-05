import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'
import Header from '../components/Header'
import type { User } from '../api/client'
import { ME_KEY } from '../hooks/useAuth'
import { useCartStore } from '../store/cart'

beforeEach(() => useCartStore.setState({ items: [] }))

function renderAs(user: User | null) {
  const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } })
  qc.setQueryData(ME_KEY, user)
  return render(<QueryClientProvider client={qc}><MemoryRouter><Header /></MemoryRouter></QueryClientProvider>)
}

describe('Header', () => {
  it('always shows the cart item count and updates it', () => {
    renderAs(null)
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0')
    act(() => {
      useCartStore.getState().addItem({ id: 1, name: 'P', category: 'Phone', grade: 'A', battery: 90, price: 1, stock: 5 }, 3)
    })
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3')
  })

  it('guests see Sign in and no Admin link', () => {
    renderAs(null)
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
  })

  it('customers see their orders but not Admin', () => {
    renderAs({ id: 2, email: 'c@example.com', name: 'Chi', role: 'user' })
    expect(screen.getByRole('link', { name: 'My orders' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
  })

  it('admins see Admin', () => {
    renderAs({ id: 1, email: 'a@example.com', name: 'Admin', role: 'admin' })
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })
})
