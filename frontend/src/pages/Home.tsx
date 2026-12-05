import { useDeferredValue, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { errorMessage, fetchProducts } from '../api/client'
import BatteryBar from '../components/BatteryBar'
import { GradeBadge, SoldOutBadge } from '../components/Badges'
import ProductImage from '../components/ProductImage'
import { CATEGORIES, GRADES, gradeInfo } from '../lib/catalog'
import { formatPrice } from '../lib/pricing'
import { isLowStock, isSoldOut } from '../lib/stock'

const SORTS = [
  { value: '', label: 'Newest listings' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'battery_desc', label: 'Battery: best first' },
]

export default function Home() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const deferredSearch = useDeferredValue(search.trim())

  const filters = { search: deferredSearch, category, grade, sort }
  const { data: products = [], isLoading, isError, error } = useQuery({
    queryKey: ['products', 'list', filters],
    queryFn: () => fetchProducts(filters),
    placeholderData: (prev) => prev,
  })

  const hasFilters = search || category || grade

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1>Refurbished devices</h1>
          <p className="muted">Tested, graded and ready for a second life.</p>
        </div>
      </div>

      <div className="filters">
        <input
          className="input search" type="search" placeholder="Search by name…" aria-label="Search by name"
          value={search} onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input" aria-label="Grade" value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">All grades</option>
          {GRADES.map((g) => <option key={g} value={g}>Grade {g} — {gradeInfo(g).label}</option>)}
        </select>
        <select className="input" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {isError && <div className="alert">{errorMessage(error)}</div>}
      {isLoading && <p className="muted">Loading devices…</p>}

      {!isLoading && !isError && products.length === 0 && (
        <div className="card empty">
          <p className="muted">No devices match your search.</p>
          {hasFilters && (
            <button className="btn ghost" onClick={() => { setSearch(''); setCategory(''); setGrade('') }}>
              Clear filters
            </button>
          )}
        </div>
      )}

      <div className="grid" data-testid="product-grid">
        {products.map((p) => {
          const soldOut = isSoldOut(p.stock)
          return (
            <Link key={p.id} to={`/product/${p.id}`} className={`product-card${soldOut ? ' is-sold-out' : ''}`} data-testid="product-card">
              <div className="thumb">
                <ProductImage photo={p.photo} alt={p.name} />
                {soldOut && <SoldOutBadge />}
              </div>
              <div className="body">
                <div className="name">{p.name}</div>
                <div className="row" style={{ gap: 8 }}>
                  <GradeBadge grade={p.grade} showLabel={false} />
                  <span className="muted small">{p.category}</span>
                </div>
                <BatteryBar pct={p.battery} />
                <div className="spread">
                  <span className="price">{formatPrice(p.price)}</span>
                  {!soldOut && isLowStock(p.stock) && <span className="small" style={{ color: 'var(--warn)', fontWeight: 700 }}>Only {p.stock} left</span>}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
