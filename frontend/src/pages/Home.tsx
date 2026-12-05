import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api, { Product, formatPrice, GRADE_COLORS } from '../api/client'
import BatteryBar from '../components/BatteryBar'

const CATEGORIES = ['', 'Laptop', 'Phone', 'Tablet', 'Accessory']
const GRADES = ['', 'A', 'B', 'C', 'Parts']
const SORTS = [
  { value: '', label: 'Default' },
  { value: 'price_asc', label: 'Price ↑' },
  { value: 'price_desc', label: 'Price ↓' },
  { value: 'battery_desc', label: 'Battery ↓' },
]

export default function Home() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['products', search, category, grade, sort],
    queryFn: () =>
      api.get('/products', { params: { search: search || undefined, category: category || undefined, grade: grade || undefined, sort: sort || undefined } })
        .then((r) => r.data),
  })

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 20 }}>Thiết bị tân trang</h1>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <input
          placeholder="Tìm kiếm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #ccc', flex: 1, minWidth: 200 }}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #ccc' }}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c || 'All categories'}</option>)}
        </select>
        <select value={grade} onChange={(e) => setGrade(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #ccc' }}>
          {GRADES.map((g) => <option key={g} value={g}>{g || 'All grades'}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #ccc' }}>
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {isLoading && <p>Loading...</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
        {products.map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              background: '#fff', borderRadius: 10, overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              transition: 'transform 0.15s', cursor: 'pointer',
              opacity: p.stock === 0 ? 0.6 : 1,
            }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
            >
              <div style={{ height: 160, background: '#F0F4F5', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {p.photo
                  ? <img src={`/images/${p.photo}`} alt={p.name} style={{ maxHeight: 160, maxWidth: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 48 }}>📱</span>}
              </div>
              <div style={{ padding: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6, lineHeight: 1.3 }}>{p.name}</div>
                <div style={{ marginBottom: 6 }}>
                  <span style={{
                    background: GRADE_COLORS[p.grade] ?? '#888',
                    color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 600,
                  }}>Grade {p.grade}</span>
                </div>
                <BatteryBar pct={p.battery} />
                <div style={{ marginTop: 10, fontWeight: 700, fontSize: 17, color: '#04232E' }}>
                  {formatPrice(p.price)}
                </div>
                {p.stock === 0
                  ? <div style={{ marginTop: 6, color: '#ef4444', fontWeight: 600, fontSize: 13 }}>Sold out</div>
                  : <div style={{ marginTop: 6, color: '#888', fontSize: 12 }}>Còn {p.stock} chiếc</div>}
              </div>
            </div>
          </Link>
        ))}
      </div>
      {!isLoading && products.length === 0 && (
        <p style={{ color: '#888', textAlign: 'center', marginTop: 48 }}>Không tìm thấy sản phẩm nào.</p>
      )}
    </div>
  )
}
