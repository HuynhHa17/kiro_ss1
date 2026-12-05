import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container narrow">
      <div className="card empty">
        <h1>Page not found</h1>
        <p className="muted" style={{ margin: '10px 0 18px' }}>The page you are looking for does not exist.</p>
        <Link className="btn" to="/">Back to store</Link>
      </div>
    </div>
  )
}
