import { Link, Navigate, useLocation } from 'react-router-dom'
import type { Role } from '../api/client'
import { useAuth } from '../hooks/useAuth'

/**
 * Hides a page from people without the right role. This is for the interface only:
 * the API checks the role on every request, so skipping this guard reveals nothing.
 */
export default function RequireRole({ role, children }: { role: Role; children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <div className="container"><p className="muted">Checking your account…</p></div>
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  if (role === 'admin' && user.role !== 'admin') {
    return (
      <div className="container narrow">
        <div className="card empty">
          <h1>This area is for staff</h1>
          <p className="muted">You are signed in as {user.email}, which is a customer account.</p>
          <Link className="btn" to="/">Back to the store</Link>
        </div>
      </div>
    )
  }
  return <>{children}</>
}
