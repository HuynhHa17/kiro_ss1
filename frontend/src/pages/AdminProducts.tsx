import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api, { errorMessage, fetchImages, fetchProducts, type Product } from '../api/client'
import AdminNav from '../components/AdminNav'
import { GradeBadge, SoldOutBadge } from '../components/Badges'
import ProductImage from '../components/ProductImage'
import { CATEGORIES, GRADES, gradeInfo } from '../lib/catalog'
import { formatPrice } from '../lib/pricing'
import { isLowStock, isSoldOut } from '../lib/stock'
import { validateProduct, type ProductErrors, type ProductForm } from '../lib/validation'

const blank: ProductForm = {
  name: '', category: 'Phone', grade: 'A', battery: '100', price: '', stock: '1', description: '', photo: '',
}

const toForm = (p: Product): ProductForm => ({
  name: p.name, category: p.category, grade: p.grade, battery: String(p.battery), price: String(p.price),
  stock: String(p.stock), description: p.description ?? '', photo: p.photo ?? '',
})

export default function AdminProducts() {
  const qc = useQueryClient()
  const [editingId, setEditingId] = useState<number | 'new' | null>(null)
  const [form, setForm] = useState<ProductForm>(blank)
  const [errors, setErrors] = useState<ProductErrors>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const { data: products = [], isLoading, isError, error } = useQuery({
    queryKey: ['products', 'list', {}], queryFn: () => fetchProducts(),
  })
  const { data: images = [] } = useQuery({ queryKey: ['images'], queryFn: fetchImages, enabled: editingId !== null })

  const openNew = () => { setForm(blank); setErrors({}); setSaveError(null); setEditingId('new') }
  const openEdit = (p: Product) => { setForm(toForm(p)); setErrors({}); setSaveError(null); setEditingId(p.id) }
  const close = () => setEditingId(null)

  const set = (key: keyof ProductForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const save = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const found = validateProduct(form)
    setErrors(found)
    if (Object.keys(found).length) return
    const body = {
      name: form.name.trim(), category: form.category, grade: form.grade,
      battery: +form.battery, price: +form.price, stock: +form.stock,
      description: form.description.trim() || null, photo: form.photo || null,
    }
    setSaving(true)
    setSaveError(null)
    try {
      if (editingId === 'new') await api.post('/products', body)
      else await api.put(`/products/${editingId}`, body)
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['products'] }),
        qc.invalidateQueries({ queryKey: ['overview'] }),
      ])
      close()
    } catch (err) {
      setSaveError(errorMessage(err, 'Could not save the product.'))
    } finally {
      setSaving(false)
    }
  }

  const field = (key: keyof ProductForm, label: string, input: React.ReactNode, full = false) => (
    <div className={`field${full ? ' full' : ''}`}>
      <label htmlFor={`p-${key}`}>{label}</label>
      {input}
      {errors[key] && <span className="error-text">{errors[key]}</span>}
    </div>
  )
  const cls = (key: keyof ProductForm) => `input${errors[key] ? ' invalid' : ''}`

  return (
    <div className="container">
      <div className="page-head"><h1>Admin</h1></div>
      <AdminNav />
      <div className="spread" style={{ marginBottom: 16 }}>
        <h2>Products ({products.length})</h2>
        <button className="btn accent" onClick={openNew}>+ Add product</button>
      </div>

      {isLoading && <p className="muted">Loading…</p>}
      {isError && <div className="alert">{errorMessage(error)}</div>}

      <div className="card flush table-wrap">
        <table className="table" data-testid="admin-products">
          <thead>
            <tr><th></th><th>Name</th><th>Category</th><th>Grade</th><th className="num">Battery</th><th className="num">Price</th><th className="num">Stock</th><th></th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><div className="thumb-sm"><ProductImage photo={p.photo} alt="" /></div></td>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{p.category}</td>
                <td><GradeBadge grade={p.grade} showLabel={false} /></td>
                <td className="num">{p.battery}%</td>
                <td className="num">{formatPrice(p.price)}</td>
                <td className="num">
                  {isSoldOut(p.stock) ? <SoldOutBadge /> : <span style={isLowStock(p.stock) ? { color: 'var(--warn)', fontWeight: 700 } : undefined}>{p.stock}</span>}
                </td>
                <td className="num"><button className="btn sm ghost" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingId !== null && (
        <div className="modal-backdrop" onClick={close}>
          <form className="card modal stack" role="dialog" aria-modal="true" aria-label={editingId === 'new' ? 'Add product' : 'Edit product'}
            onClick={(e) => e.stopPropagation()} onSubmit={save} noValidate>
            <h2>{editingId === 'new' ? 'Add product' : 'Edit product'}</h2>
            <div className="form-grid">
              {field('name', 'Name *', <input id="p-name" className={cls('name')} value={form.name} onChange={set('name')} autoFocus />, true)}
              {field('category', 'Category *', (
                <select id="p-category" className={cls('category')} value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              ))}
              {field('grade', 'Grade *', (
                <select id="p-grade" className={cls('grade')} value={form.grade} onChange={set('grade')}>
                  {GRADES.map((g) => <option key={g} value={g}>{g} — {gradeInfo(g).label}</option>)}
                </select>
              ))}
              {field('price', 'Price (VND) *', <input id="p-price" className={cls('price')} inputMode="numeric" value={form.price} onChange={set('price')} />)}
              {field('stock', 'Stock *', <input id="p-stock" className={cls('stock')} inputMode="numeric" value={form.stock} onChange={set('stock')} />)}
              {field('battery', 'Battery health (%) *', <input id="p-battery" className={cls('battery')} inputMode="numeric" value={form.battery} onChange={set('battery')} />)}
              {field('description', 'Description', <textarea id="p-description" className="input" rows={3} value={form.description} onChange={set('description')} />, true)}
              <div className="field full">
                <label>Photo (optional, from seed/images)</label>
                <div className="image-picker" role="radiogroup" aria-label="Photo">
                  <button type="button" role="radio" aria-checked={!form.photo} className={`image-option none${!form.photo ? ' selected' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, photo: '' }))}>No photo</button>
                  {images.map((img) => (
                    <button type="button" role="radio" aria-checked={form.photo === img} key={img} title={img}
                      className={`image-option${form.photo === img ? ' selected' : ''}`}
                      onClick={() => setForm((f) => ({ ...f, photo: img }))}>
                      <ProductImage photo={img} alt={img} />
                    </button>
                  ))}
                </div>
                {form.photo && !images.includes(form.photo) && images.length > 0 && (
                  <span className="error-text">“{form.photo}” is not in seed/images.</span>
                )}
              </div>
            </div>
            {saveError && <div className="alert" role="alert">{saveError}</div>}
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn ghost" onClick={close}>Cancel</button>
              <button type="submit" className="btn accent" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
