import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api, { Product, formatPrice, GRADE_COLORS } from '../api/client'

const CATEGORIES = ['Laptop', 'Phone', 'Tablet', 'Accessory']
const GRADES = ['A', 'B', 'C', 'Parts']

const empty = (): Partial<Product> => ({
  name: '', category: 'Phone', grade: 'A', battery: 90, price: 0, stock: 0, description: '', photo: '',
})

export default function AdminProducts() {
  const qc = useQueryClient()
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [isNew, setIsNew] = useState(false)

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: () => api.get('/products').then((r) => r.data),
  })

  const save = async () => {
    if (!editing) return
    if (isNew) {
      await api.post('/products', editing)
    } else {
      await api.put(`/products/${editing.id}`, editing)
    }
    qc.invalidateQueries({ queryKey: ['products'] })
    setEditing(null)
  }

  const del = async (id: number, name: string) => {
    if (!confirm(`Xoá sản phẩm "${name}"?`)) return
    await api.delete(`/products/${id}`)
    qc.invalidateQueries({ queryKey: ['products'] })
  }

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>Quản lý sản phẩm</h1>
        <button onClick={() => { setEditing(empty()); setIsNew(true) }}
          style={{ background: '#04232E', color: '#fff', border: 'none', borderRadius: 7, padding: '10px 20px', cursor: 'pointer', fontWeight: 600 }}>
          + Thêm sản phẩm
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ background: '#F0F4F5' }}>
              {['Tên', 'Category', 'Grade', 'Battery', 'Giá', 'Stock', ''].map((h) => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} style={{ borderTop: '1px solid #f0f4f5' }}>
                <td style={{ padding: '12px 16px', fontWeight: 500 }}>{p.name}</td>
                <td style={{ padding: '12px 16px' }}>{p.category}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ background: GRADE_COLORS[p.grade], color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: 12 }}>
                    {p.grade}
                  </span>
                </td>
                <td style={{ padding: '12px 16px' }}>{p.battery}%</td>
                <td style={{ padding: '12px 16px' }}>{formatPrice(p.price)}</td>
                <td style={{ padding: '12px 16px' }}>{p.stock}</td>
                <td style={{ padding: '12px 16px', display: 'flex', gap: 8 }}>
                  <button onClick={() => { setEditing({ ...p }); setIsNew(false) }}
                    style={{ background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 5, padding: '5px 12px', cursor: 'pointer' }}>
                    Sửa
                  </button>
                  <button onClick={() => del(p.id, p.name)}
                    style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 5, padding: '5px 12px', cursor: 'pointer' }}>
                    Xoá
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {editing && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
        }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 28, width: 500, maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: 20 }}>{isNew ? 'Thêm sản phẩm' : 'Sửa sản phẩm'}</h2>
            {(['name', 'description'] as const).map((f) => (
              <div key={f} style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, textTransform: 'capitalize' }}>{f}</label>
                {f === 'description'
                  ? <textarea value={(editing as any)[f] ?? ''} rows={3}
                      onChange={(e) => setEditing((p) => ({ ...p!, [f]: e.target.value }))}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #ccc', boxSizing: 'border-box' }} />
                  : <input value={(editing as any)[f] ?? ''}
                      onChange={(e) => setEditing((p) => ({ ...p!, [f]: e.target.value }))}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #ccc', boxSizing: 'border-box' }} />}
              </div>
            ))}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { key: 'category', label: 'Category', options: CATEGORIES },
                { key: 'grade', label: 'Grade', options: GRADES },
              ].map(({ key, label, options }) => (
                <div key={key}>
                  <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>{label}</label>
                  <select value={(editing as any)[key] ?? ''}
                    onChange={(e) => setEditing((p) => ({ ...p!, [key]: e.target.value }))}
                    style={{ width: '100%', padding: '8px', borderRadius: 6, border: '1px solid #ccc' }}>
                    {options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              {(['battery', 'price', 'stock'] as const).map((f) => (
                <div key={f}>
                  <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, textTransform: 'capitalize' }}>{f}</label>
                  <input type="number" value={(editing as any)[f] ?? 0}
                    onChange={(e) => setEditing((p) => ({ ...p!, [f]: +e.target.value }))}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #ccc', boxSizing: 'border-box' }} />
                </div>
              ))}
              <div>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Photo filename</label>
                <input value={editing.photo ?? ''}
                  onChange={(e) => setEditing((p) => ({ ...p!, photo: e.target.value }))}
                  placeholder="e.g. iphone-13.jpg"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button onClick={save}
                style={{ flex: 1, background: '#04232E', color: '#fff', border: 'none', borderRadius: 7, padding: '11px', fontWeight: 600, cursor: 'pointer' }}>
                Lưu
              </button>
              <button onClick={() => setEditing(null)}
                style={{ flex: 1, background: '#eee', border: 'none', borderRadius: 7, padding: '11px', cursor: 'pointer' }}>
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
