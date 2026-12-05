import { useDeferredValue, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { errorMessage, fetchProducts } from '../api/client'
import BatteryBar from '../components/BatteryBar'
import { SoldOutBadge } from '../components/Badges'
import GradeStamp from '../components/GradeStamp'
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
  // The whole catalogue, for the per-grade counts in the scale.
  const { data: all = [] } = useQuery({ queryKey: ['products', 'list', {}], queryFn: () => fetchProducts() })
  const countFor = (g: string) => all.filter((p) => p.grade === g).length

  const hasFilters = search || category || grade
  const clear = () => { setSearch(''); setCategory(''); setGrade('') }

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <h1>Every device here was opened, tested and graded before it was listed.</h1>
            <p>The grade tells you how it looks. The battery figure tells you how long it lasts. Pick a grade to see only those devices.</p>
          </div>

          <div className="grade-scale" role="group" aria-label="Grade">
            {GRADES.map((g) => {
              const info = gradeInfo(g)
              const on = grade === g
              const n = countFor(g)
              return (
                <button
                  key={g} type="button" className={`grade-step${on ? ' on' : ''}`} aria-pressed={on}
                  onClick={() => setGrade(on ? '' : g)}
                  aria-label={`Grade ${g}, ${info.label}, ${n} devices`}
                >
                  <GradeStamp grade={g} size="lg" />
                  <span className="grade-step-text">
                    <strong>{info.label}</strong>
                    <span>{info.meaning}</span>
                    <span className="grade-count">{n} {n === 1 ? 'device' : 'devices'}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <div className="container">
        <div className="filters">
          <input
            className="input search" type="search" placeholder="Search by name, e.g. iPhone 13" aria-label="Search by name"
            value={search} maxLength={100} onChange={(e) => setSearch(e.target.value)}
          />
          <select className="input" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="input" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        <div className="results-line">
          <span className="muted" aria-live="polite">
            {isLoading ? 'Loading devices…' : `${products.length} ${products.length === 1 ? 'device' : 'devices'}`}
            {grade && `, grade ${grade}`}
          </span>
          {hasFilters && <button className="link-btn" onClick={clear}>Clear filters</button>}
        </div>

        {isError && <div className="alert">{errorMessage(error)}</div>}

        {!isLoading && !isError && products.length === 0 && (
          <div className="card empty">
            <p className="muted">Nothing matches these filters. Try another grade or a shorter search.</p>
            {hasFilters && <button className="btn ghost" onClick={clear}>Clear filters</button>}
          </div>
        )}

        <div className="grid" data-testid="product-grid">
          {products.map((p) => {
            const soldOut = isSoldOut(p.stock)
            return (
              <Link key={p.id} to={`/product/${p.id}`} className={`product-card${soldOut ? ' is-sold-out' : ''}`} data-testid="product-card">
                <div className="thumb">
                  <ProductImage photo={p.photo} alt={p.name} />
                  <span className="thumb-stamp"><GradeStamp grade={p.grade} /></span>
                  {soldOut && <SoldOutBadge />}
                </div>
                <div className="body">
                  <div>
                    <div className="name">{p.name}</div>
                    <div className="muted small">{p.category}, {gradeInfo(p.grade).label.toLowerCase()}</div>
                  </div>
                  <BatteryBar pct={p.battery} />
                  <div className="spread">
                    <span className="price">{formatPrice(p.price)}</span>
                    {!soldOut && isLowStock(p.stock) && <span className="low-stock">Only {p.stock} left</span>}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </>
  )
}
