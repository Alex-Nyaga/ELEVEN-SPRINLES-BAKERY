import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Modal, Empty, Field } from '../components/UI'
import ShowMore from '../components/ShowMore'
import Icon from '../components/Icon'
import SelectOther from '../components/SelectOther'
import { fmtMoney, today, suggestedRestock, isEnding, depletionPct } from '../lib/utils'
import { UNITS, INGREDIENT_GROUPS } from '../lib/constants'

export default function Ingredients() {
  const { db, update, uid } = useApp()
  const currency = db.settings?.currency || 'KES'
  const ingredients = db.ingredients || []

  // ingredient add/edit
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', unit: 'kg', qty: '', reorderLevel: '', costPerUnit: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const reset = () => { setForm({ name: '', unit: 'kg', qty: '', reorderLevel: '', costPerUnit: '' }); setEditing(null) }
  const openAdd = () => { reset(); setOpen(true) }
  const openEdit = (i) => { setEditing(i.id); setForm({ name: i.name, unit: i.unit, qty: i.qty, reorderLevel: i.reorderLevel, costPerUnit: i.costPerUnit }); setOpen(true) }

  const save = () => {
    if (!form.name.trim()) { alert('Ingredient name is required.'); return }
    const qty = Number(form.qty) || 0
    const reorderLevel = Number(form.reorderLevel) || 0
    const existing = editing ? (db.ingredients || []).find(p => p.id === editing) : null
    const capacity = Math.max(Number(existing?.capacity) || 0, qty, reorderLevel * 2)
    const obj = {
      id: editing || uid(), name: form.name.trim(), unit: form.unit,
      qty, reorderLevel, capacity,
      costPerUnit: Number(form.costPerUnit) || 0,
    }
    update(prev => {
      const list = prev.ingredients || []
      const exists = list.findIndex(p => p.id === obj.id)
      return { ...prev, ingredients: exists > -1 ? list.map(p => p.id === obj.id ? { ...p, ...obj } : p) : [...list, obj] }
    })
    setOpen(false); reset()
  }

  const del = (id) => {
    if (!confirm('Delete this ingredient? Recipes using it will lose that line.')) return
    update(prev => ({
      ...prev,
      ingredients: (prev.ingredients || []).filter(p => p.id !== id),
      products: (prev.products || []).map(p => ({ ...p, recipe: (p.recipe || []).filter(l => l.ingredientId !== id) })),
    }))
  }

  // Buy (restock) modal
  const [buyOpen, setBuyOpen] = useState(false)
  const [buy, setBuy] = useState({ ingredientId: '', qty: '', unitCost: '', date: today() })
  const openBuy = (i) => { setBuy({ ingredientId: i?.id || '', qty: '', unitCost: i?.costPerUnit || '', date: today() }); setBuyOpen(true) }
  const saveBuy = () => {
    const ing = ingredients.find(x => x.id === buy.ingredientId)
    if (!ing) { alert('Choose an ingredient.'); return }
    const qty = Number(buy.qty) || 0
    if (qty <= 0) { alert('Enter a quantity.'); return }
    const unitCost = Number(buy.unitCost) || Number(ing.costPerUnit) || 0
    const total = qty * unitCost
    update(prev => ({
      ...prev,
      ingredients: prev.ingredients.map(x => {
        if (x.id !== ing.id) return x
        const newQty = Number(x.qty) + qty
        const capacity = Math.max(Number(x.capacity) || 0, newQty, Number(x.reorderLevel || 0) * 2)
        return { ...x, qty: newQty, costPerUnit: unitCost, capacity }
      }),
      purchases: [{ id: uid(), date: buy.date, ingredientId: ing.id, qty, unitCost, total, ts: new Date().toISOString() }, ...(prev.purchases || [])],
    }))
    setBuyOpen(false)
  }

  const lowStock = ingredients.filter(i => isEnding(i) || Number(i.qty) <= Number(i.reorderLevel || 0))
  const stockValue = ingredients.reduce((a, b) => a + Number(b.qty) * Number(b.costPerUnit || 0), 0)

  const level = (i) => {
    const remaining = Math.round((1 - depletionPct(i)) * 100)
    const pct = remaining
    const color = Number(i.qty) <= Number(i.reorderLevel || 0) ? 'var(--red)'
      : isEnding(i) ? 'var(--amber)' : 'var(--green)'
    return { pct, color, remaining }
  }

  return (
    <div className="theme-stock">
      <div className="page-hdr">
        <div className="page-title" style={{ color: 'var(--stock-h)' }}>Ingredients</div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={() => openBuy(null)}><Icon name="plus" size={15} /> Buy Stock</button>
          <button className="btn btn-outline btn-sm" onClick={openAdd}>Add Ingredient</button>
        </div>
      </div>

      <div className="metrics" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div><div className="metric-label">Ingredients</div><div className="metric-val">{ingredients.length}</div><div className="metric-sub">{lowStock.length} running low</div></div>
        <div><div className="metric-label">Stock Value</div><div className="metric-val">{currency} {stockValue.toLocaleString()}</div></div>
        <div><div className="metric-label">To Buy</div><div className="metric-val" style={{ color: lowStock.length ? 'var(--red)' : 'var(--green)' }}>{lowStock.length}</div><div className="metric-sub">items to restock</div></div>
      </div>

      {/* Shopping list */}
      {lowStock.length > 0 && (
        <>
          <div className="section-head">Shopping list - buy these</div>
          <div className="card">
            {lowStock.map(i => (
              <div key={i.id} className="flex" style={{ justifyContent: 'space-between', padding: '.6rem 0', borderBottom: '1px solid var(--border)' }}>
                <div className="li-main">
                  <div className="li-title">{i.name}</div>
                  <div className="li-sub">{i.qty} {i.unit} left · reorder at {i.reorderLevel} {i.unit}</div>
                </div>
                <div className="flex" style={{ gap: '.5rem' }}>
                  <span className="badge bg-amber">buy ~{suggestedRestock(i)} {i.unit}</span>
                  <button className="btn btn-primary btn-xs" onClick={() => openBuy(i)}>Buy</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* All ingredients */}
      <div className="section-head">All ingredients</div>
      <div className="card">
        {ingredients.length === 0
          ? <Empty icon={<Icon name="box" size={34} />} text="No ingredients yet. Add flour, sugar, essence…" />
          : <div className="tbl-wrap"><table>
            <thead><tr><th>Name</th><th>Level</th><th>Qty</th><th>Reorder</th><th>Unit Cost</th><th>Value</th><th></th></tr></thead>
            <tbody><ShowMore rows={ingredients} cols={7} render={(i) => {
              const lv = level(i)
              return (
                <tr key={i.id}>
                  <td><strong>{i.name}</strong></td>
                  <td style={{ minWidth: 110 }}><div className="prog-bar"><div className="prog-fill" style={{ width: lv.pct + '%', background: lv.color }} /></div></td>
                  <td><span className="badge" style={{ background: 'var(--surface2)', color: lv.color }}>{i.qty} {i.unit}</span></td>
                  <td className="text-sm text-muted">{i.reorderLevel} {i.unit}</td>
                  <td>{currency} {Number(i.costPerUnit || 0).toLocaleString()}</td>
                  <td>{currency} {(Number(i.qty) * Number(i.costPerUnit || 0)).toLocaleString()}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-outline btn-xs" onClick={() => openBuy(i)} title="Buy / restock"><Icon name="plus" size={14} /></button>
                    <button className="btn btn-outline btn-xs" onClick={() => openEdit(i)} title="Edit"><Icon name="edit" size={14} /></button>
                    <button className="btn btn-outline btn-xs" onClick={() => del(i.id)} title="Delete"><Icon name="trash" size={14} /></button>
                  </td>
                </tr>
              )
            }} /></tbody>
          </table></div>}
      </div>

      {/* Add/Edit ingredient */}
      {open && (
        <Modal title={editing ? 'Edit Ingredient' : 'Add Ingredient'} onClose={() => setOpen(false)}>
          <div className="form-grid">
            <Field label="Ingredient *">
              <SelectOther value={form.name} onChange={v => set('name', v)} groups={INGREDIENT_GROUPS} placeholder="Choose an ingredient…" otherLabel="Other ingredient…" />
            </Field>
            <Field label="Unit">
              <SelectOther value={form.unit} onChange={v => set('unit', v)} options={UNITS} otherLabel="Other unit…" />
            </Field>
            <Field label="Current Qty"><input type="number" min="0" value={form.qty} onChange={e => set('qty', e.target.value)} placeholder="0" /></Field>
            <Field label="Reorder Level"><input type="number" min="0" value={form.reorderLevel} onChange={e => set('reorderLevel', e.target.value)} placeholder="0" /></Field>
            <Field label="Cost per Unit"><input type="number" min="0" value={form.costPerUnit} onChange={e => set('costPerUnit', e.target.value)} placeholder="0" /></Field>
          </div>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={save}>Save</button>
            <button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </Modal>
      )}

      {/* Buy / restock */}
      {buyOpen && (
        <Modal title="Buy Stock" onClose={() => setBuyOpen(false)}>
          <div className="form-grid">
            <div className="fg fg-full"><label>Ingredient *</label>
              <select value={buy.ingredientId} onChange={e => { const i = ingredients.find(x => x.id === e.target.value); setBuy(b => ({ ...b, ingredientId: e.target.value, unitCost: i?.costPerUnit || '' })) }}>
                <option value="">Select…</option>
                {ingredients.map(i => <option key={i.id} value={i.id}>{i.name} ({i.qty} {i.unit} in stock)</option>)}
              </select>
            </div>
            <Field label="Quantity bought"><input type="number" min="0" value={buy.qty} onChange={e => setBuy(b => ({ ...b, qty: e.target.value }))} placeholder="0" /></Field>
            <Field label="Unit cost"><input type="number" min="0" value={buy.unitCost} onChange={e => setBuy(b => ({ ...b, unitCost: e.target.value }))} placeholder="0" /></Field>
            <Field label="Date"><input type="date" value={buy.date} max={today()} onChange={e => setBuy(b => ({ ...b, date: e.target.value }))} /></Field>
            <div className="fg"><label>Total</label><div style={{ padding: '.6rem .9rem', fontWeight: 700, color: 'var(--red)' }}>{fmtMoney((Number(buy.qty) || 0) * (Number(buy.unitCost) || 0), currency)}</div></div>
          </div>
          <div className="insight info mt1"><div className="insight-icon" style={{ color: 'var(--blue)' }}><Icon name="trend" size={18} /></div><div><div className="insight-title">This adds to your pantry</div><div className="insight-desc">Stock goes up and the purchase is recorded as money spent.</div></div></div>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={saveBuy}>Save Purchase</button>
            <button className="btn btn-outline" onClick={() => setBuyOpen(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}