import { Link, NavLink } from 'react-router-dom'
import { selectCount, useCartStore } from '../store/cart'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  const count = useCartStore(selectCount)

  return (
    <header className="site-header">
      <div className="inner">
        <Link to="/" className="logo">
          <span className="logo-mark" aria-hidden />
          Take Ownership
        </Link>
        <nav className="nav" aria-label="Main">
          <NavLink to="/" end>Store</NavLink>
          <NavLink to="/admin">Admin</NavLink>
          <NavLink to="/cart" className="cart-link" aria-label={`Cart, ${count} items`}>
            Cart <span className="cart-count" data-testid="cart-count">{count}</span>
          </NavLink>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
