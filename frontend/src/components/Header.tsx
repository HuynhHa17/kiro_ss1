import { Link } from 'react-router-dom'
import { useCartStore } from '../store/cart'

export default function Header() {
  const count = useCartStore((s) => s.totalCount())()

  return (
    <header style={{
      background: '#04232E', color: '#fff', padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: 56, position: 'sticky', top: 0, zIndex: 100,
    }}>
      <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 20 }}>
        Take Ownership
      </Link>
      <nav style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <Link to="/" style={{ color: '#ccc', textDecoration: 'none' }}>Store</Link>
        <Link to="/admin" style={{ color: '#ccc', textDecoration: 'none' }}>Admin</Link>
        <Link to="/cart" style={{
          color: '#fff', textDecoration: 'none', background: '#1a4a5e',
          padding: '6px 14px', borderRadius: 6, fontWeight: 600,
        }}>
          🛒 Cart {count > 0 && <span style={{
            background: '#ef4444', borderRadius: '50%',
            padding: '2px 7px', fontSize: 12, marginLeft: 4,
          }}>{count}</span>}
        </Link>
      </nav>
    </header>
  )
}
