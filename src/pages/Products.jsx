import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Modal, Empty, Field } from '../components/UI'
import ShowMore from '../components/ShowMore'
import Icon from '../components/Icon'
import SelectOther from '../components/SelectOther'
import { fmtMoney, ingMap, recipeUnitCost } from '../lib/utils'
import { PRODUCT_CATEGORIES } from '../lib/constants'

export default function Products() {
  const { db, update, uid } = useApp()
  const currency = db.settings?.currency || 'KES'
  const ingredients = db.ingredients || []
  const imap = ingMap(db)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', category: 'Cake', price: '', active: true, recipe: [] })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const reset = () => { setForm({ name: '', category: 'Cake', price: '', active: true, recipe: [] }); setEditing(null) }
  const openAdd = () => { reset(); setOpen(true) }
  const openEdit = (p) => { setEditing(p.id); setForm({ name: p.name, category: p.category, price: p.price, active: p.active !== false, recipe: p.recipe || [] }); setOpen(true) }

  const addLine = () => setForm(f => ({ ...f, recipe: [...f.recipe, { ingredientId: '', qty: '' }] }))
  const setLine = (idx, k, v) => setForm(f => ({ ...f, recipe: f.recipe.map((l, i) => i === idx ? { ...l, [k]: v } : l) }))
  const removeLine = (idx) => setForm(f => ({ ...f, recipe: f.recipe.filter((_, i) => i !== idx) }))

  const previewCost = form.recipe.reduce((sum, l) => {
    const ing = imap[l.ingredientId]
    return sum + Number(l.qty || 0) * Number(ing?.costPerUnit || 0)
  }, 0)

  const save = () => {
    if (!form.name.trim()) { alert('Product name is required.'); return }
    const recipe = form.recipe.filter(l => l.ingredientId && Number(l.qty) > 0)
    const obj = {
      id: editing || uid(), name: form.name.trim(), category: form.category,
      price: Number(form.price) || 0, active: form.active, recipe,
    }
    update(prev => {
      const list = prev.products || []
      const exists = list.findIndex(p => p.id === obj.id)
      return { ...prev, products: exists > -1 ? list.map(p => p.id === obj.id ? { ...p, ...obj } : p) : [...list, obj] }
    })
    setOpen(false); reset()
  }

  const del = (id) => {
    if (!confirm('Delete this product?')) return
    update(prev => ({ ...prev, products: (prev.products || []).filter(p => p.id !== id) }))
  }

  const products = db.products || []

  return (
    <div className="theme-product">
      <div className="page-hdr">
        <div className="page-title" style={{ color: 'var(--product-h)' }}>Products <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic' }}>&</span> Recipes</div>
        <div className="page-actions"><button className="btn btn-primary btn-sm" onClick={openAdd}><Icon name="plus" size={15} /> Add Product</button></div>
      </div>

      {products.length === 0
        ? <div className="card"><Empty icon={<Icon name="book" size={34} />} text="No products yet. Add a cake, bread or drink with its recipe." /></div>
        : <div className="card">
          <div className="card-hdr"><div className="card-title">Menu</div><div className="card-sub">{products.length} item(s)</div></div>
          <div className="tbl-wrap"><table>
            <thead><tr><th>Name</th><th>Category</th><th>Recipe cost</th><th>Price</th><th>Margin</th><th>Status</th><th></th></tr></thead>
            <tbody><ShowMore rows={products} cols={7} render={(p) => {
              const cost = recipeUnitCost(p, imap)
              const margin = Number(p.price) - cost
              const pct = Number(p.price) > 0 ? (margin / Number(p.price) * 100) : 0
              return (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td className="text-sm">{p.category}</td>
                  <td>{fmtMoney(cost, currency)} <span className="text-sm text-muted">({p.recipe?.length || 0} ingr.)</span></td>
                  <td style={{ fontWeight: 700 }}>{fmtMoney(p.price, currency)}</td>
                  <td style={{ color: margin >= 0 ? 'var(--green)' : 'var(--red)' }}>{fmtMoney(margin, currency)} <span className="text-sm">({pct.toFixed(0)}%)</span></td>
                  <td><span className={'badge ' + (p.active !== false ? 'bg-green' : 'bg-gray')}>{p.active !== false ? 'active' : 'hidden'}</span></td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-outline btn-xs" onClick={() => openEdit(p)} title="Edit"><Icon name="edit" size={14} /></button>
                    <button className="btn btn-outline btn-xs" onClick={() => del(p.id)} title="Delete"><Icon name="trash" size={14} /></button>
                  </td>
                </tr>
              )
            }} /></tbody>
          </table></div>
        </div>}

      {open && (
        <Modal title={editing ? 'Edit Product' : 'Add Product'} onClose={() => setOpen(false)}>
          <div className="form-grid">
            <div className="fg fg-full"><label>Name *</label><input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Vanilla Cake" /></div>
            <Field label="Category">
              <SelectOther value={form.category} onChange={v => set('category', v)} options={PRODUCT_CATEGORIES} otherLabel="Other category…" />
            </Field>
            <Field label="Selling price"><input type="number" min="0" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0" /></Field>
          </div>

          <div className="section-divider">Recipe - used per 1 unit</div>
          {ingredients.length === 0 && <div className="insight warn"><div className="insight-icon" style={{ color: 'var(--amber)' }}><Icon name="alert" size={18} /></div><div><div className="insight-title">No ingredients yet</div><div className="insight-desc">Add ingredients on the Ingredients page first.</div></div></div>}
          {form.recipe.map((l, idx) => (
            <div key={idx} className="flex" style={{ gap: '.5rem', marginBottom: '.5rem', alignItems: 'flex-end' }}>
              <div className="fg" style={{ flex: 1 }}><label>Ingredient</label>
                <select value={l.ingredientId} onChange={e => setLine(idx, 'ingredientId', e.target.value)}>
                  <option value="">Select…</option>
                  {ingredients.map(i => <option key={i.id} value={i.id}>{i.name} ({currency} {i.costPerUnit}/{i.unit})</option>)}
                </select>
              </div>
              <div className="fg" style={{ width: 110 }}><label>Qty / unit</label><input type="number" min="0" value={l.qty} onChange={e => setLine(idx, 'qty', e.target.value)} placeholder="0" /></div>
              <button className="btn btn-outline btn-sm" onClick={() => removeLine(idx)} title="Remove"><Icon name="x" size={14} /></button>
            </div>
          ))}
          <button className="btn btn-outline btn-sm mt1" onClick={addLine}><Icon name="plus" size={14} /> Add ingredient line</button>

          <div className="metrics mt1" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <div><div className="metric-label">Recipe cost / unit</div><div className="metric-val">{fmtMoney(previewCost, currency)}</div></div>
            <div><div className="metric-label">Margin / unit</div><div className="metric-val" style={{ color: Number(form.price) - previewCost >= 0 ? 'var(--green)' : 'var(--red)' }}>{fmtMoney(Number(form.price) - previewCost, currency)}</div></div>
          </div>

          <div className="modal-actions">
            <button className="btn btn-primary" onClick={save}>Save Product</button>
            <button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}