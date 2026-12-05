import { NavLink } from 'react-router-dom'

export default function AdminNav() {
  return (
    <nav className="subnav" aria-label="Admin">
      <NavLink to="/admin/overview">Overview</NavLink>
      <NavLink to="/admin/products">Products</NavLink>
      <NavLink to="/admin/orders">Orders</NavLink>
    </nav>
  )
}
