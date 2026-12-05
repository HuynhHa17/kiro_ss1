import { Link, NavLink, useNavigate } from 'react-router-dom'
import { selectCount, useCartStore } from '../store/cart'
import { useAuth, useSignOut } from '../hooks/useAuth'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  const count = useCartStore(selectCount)
  const { user, isAdmin, isLoading } = useAuth()
  const signOut = useSignOut()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <header className="site-header">
      <div className="inner">
        <Link to="/" className="logo">
          <span className="logo-mark" aria-hidden />
          Take Ownership
        </Link>
        <nav className="nav" aria-label="Main">
          <NavLink to="/" end>Store</NavLink>
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          {user && !isAdmin && <NavLink to="/account">My orders</NavLink>}
          <NavLink to="/cart" className="cart-link" aria-label={`Cart, ${count} items`}>
            Cart <span className="cart-count" data-testid="cart-count">{count}</span>
          </NavLink>
          <ThemeToggle />
          {!isLoading && (user ? (
            <span className="account">
              <span className="account-name" title={user.email}>{user.name}</span>
              <button type="button" className="nav-btn" onClick={handleSignOut}>Sign out</button>
            </span>
          ) : (
            <NavLink to="/login" className="nav-cta">Sign in</NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
