import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Modal, Empty, Field } from '../components/UI'
import ShowMore from '../components/ShowMore'
import Icon from '../components/Icon'
import { fmtDate, today, ingMap } from '../lib/utils'

export default function Bake() {
  const { db, update, uid } = useApp()
  const navigate = useNavigate()
  const [justSaved, setJustSaved] = useState(false)
  const imap = ingMap(db)
  const products = (db.products || []).filter(p => p.active !== false)

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ productId: '', qty: '', date: today(), note: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const product = products.find(p => p.id === form.productId)
  const qty = Number(form.qty) || 0
  const consumption = useMemo(() => {
    if (!product || !product.recipe) return []
    return product.recipe.map(l => ({ name: imap[l.ingredientId]?.name || '-', unit: imap[l.ingredientId]?.unit || '', qty: Number(l.qty || 0) * qty }))
  }, [product, qty, imap])

  const reset = () => setForm({ productId: '', qty: '', date: today(), note: '' })

  const save = () => {
    if (!product) { alert('Choose a product.'); return }
    if (qty <= 0) { alert('Enter how many you baked.'); return }
    const bake = { id: uid(), date: form.date, productId: product.id, qty, note: form.note.trim() }
    update(prev => {
      // deduct ingredients
      const ingredients = prev.ingredients.map(ing => {
        const line = product.recipe.find(l => l.ingredientId === ing.id)
        if (!line) return ing
        return { ...ing, qty: Math.max(0, Number(ing.qty) - Number(line.qty) * qty) }
      })
      return { ...prev, ingredients, bakes: [bake, ...(prev.bakes || [])] }
    })
    setOpen(false); reset(); setJustSaved(true)
    setTimeout(() => setJustSaved(false), 6000)
  }

  const del = (b) => {
    if (!confirm('Delete this bake? Ingredients used will be put back into stock.')) return
    const p = (db.products || []).find(x => x.id === b.productId)
    update(prev => {
      const ingredients = prev.ingredients.map(ing => {
        const line = p?.recipe?.find(l => l.ingredientId === ing.id)
        if (!line) return ing
        return { ...ing, qty: Number(ing.qty) + Number(line.qty) * Number(b.qty) }
      })
      return { ...prev, ingredients, bakes: (prev.bakes || []).filter(x => x.id !== b.id) }
    })
  }

  const bakes = [...(db.bakes || [])].sort((a, b) => b.date.localeCompare(a.date))
  const t = today()
  const todayBakes = bakes.filter(b => b.date === t)
  const unitsToday = todayBakes.reduce((a, b) => a + Number(b.qty || 0), 0)

  const nameOf = (id) => (db.products || []).find(p => p.id === id)?.name || '-'

  const consumedText = (b) => {
    const p = (db.products || []).find(x => x.id === b.productId)
    if (!p?.recipe) return '-'
    return p.recipe.map(l => `${imap[l.ingredientId]?.name || '?'} ${(Number(l.qty) * Number(b.qty)).toFixed(2).replace(/\.00$/, '')}${imap[l.ingredientId]?.unit || ''}`).join(', ')
  }

  return (
    <div className="theme-product">
      <div className="page-hdr">
        <div className="page-title" style={{ color: 'var(--product-h)' }}>Bake</div>
        <div className="page-actions">
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/sell')}><Icon name="receipt" size={15} /> Sell next</button>
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}><Icon name="plus" size={15} /> Record Bake</button>
        </div>
      </div>
      {justSaved && <div className="insight ok mb1"><div className="insight-icon" style={{ color: 'var(--green)' }}><Icon name="check" size={18} /></div><div><div className="insight-title">Bake recorded</div><div className="insight-desc">Ingredients were deducted. Ready to sell? <button className="btn btn-outline btn-xs" onClick={() => navigate('/sell')}>Go to Sell</button></div></div></div>}

      <div className="metrics" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div><div className="metric-label">Bakes Today</div><div className="metric-val">{todayBakes.length}</div></div>
        <div><div className="metric-label">Units Baked Today</div><div className="metric-val">{unitsToday}</div></div>
      </div>

      <div className="section-head">Bake log</div>
      {bakes.length === 0
        ? <div className="card"><Empty icon={<Icon name="cupcake" size={34} />} text="No bakes recorded yet." /></div>
        : <div className="card">
          <div className="tbl-wrap"><table>
            <thead><tr><th>Date</th><th>Product</th><th>Qty</th><th>Ingredients used</th><th>Note</th><th></th></tr></thead>
            <tbody><ShowMore rows={bakes} cols={6} render={(b) => (
              <tr key={b.id}>
                <td>{fmtDate(b.date)}</td>
                <td><strong>{nameOf(b.productId)}</strong></td>
                <td>{b.qty}</td>
                <td className="text-sm text-muted">{consumedText(b)}</td>
                <td className="text-sm text-muted">{b.note || '-'}</td>
                <td><button className="btn btn-outline btn-xs" onClick={() => del(b)} title="Delete"><Icon name="trash" size={14} /></button></td>
              </tr>
            )} /></tbody>
          </table></div>
        </div>}

      {open && (
        <Modal title="Record a Bake" onClose={() => setOpen(false)}>
          <div className="form-grid">
            <div className="fg fg-full"><label>Product *</label>
              <select value={form.productId} onChange={e => set('productId', e.target.value)}>
                <option value="">Select…</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <Field label="How many baked"><input type="number" min="1" value={form.qty} onChange={e => set('qty', e.target.value)} placeholder="0" /></Field>
            <Field label="Date"><input type="date" value={form.date} max={today()} onChange={e => set('date', e.target.value)} /></Field>
            <div className="fg fg-full"><label>Note (optional)</label><input value={form.note} onChange={e => set('note', e.target.value)} placeholder="e.g. Morning batch" /></div>
          </div>

          {consumption.length > 0 && (
            <>
              <div className="section-divider">Ingredients that will be used</div>
              <ul className="list">
                {consumption.map((c, i) => (
                  <li key={i}>
                    <div className="li-main"><div className="li-title">{c.name}</div></div>
                    <div className="li-end">−{c.qty.toFixed(2).replace(/\.00$/, '')} {c.unit}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
          {products.length === 0 && <div className="insight warn mt1"><div className="insight-icon" style={{ color: 'var(--amber)' }}><Icon name="alert" size={18} /></div><div><div className="insight-title">No products yet</div><div className="insight-desc">Add products & recipes first.</div></div></div>}

          <div className="modal-actions">
            <button className="btn btn-primary" onClick={save}>Save Bake</button>
            <button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}