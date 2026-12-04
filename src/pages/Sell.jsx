import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Modal, Empty, Field } from '../components/UI'
import ShowMore from '../components/ShowMore'
import Icon from '../components/Icon'
import { fmtMoney, fmtDate, today, ingMap, recipeUnitCost } from '../lib/utils'
import { celebrate } from '../lib/celebrate'

export default function Sell() {
  const { db, update, uid } = useApp()
  const navigate = useNavigate()
  const currency = db.settings?.currency || 'KES'
  const imap = ingMap(db)
  const products = (db.products || []).filter(p => p.active !== false)
  const pmap = useMemo(() => { const m = {}; for (const p of db.products || []) m[p.id] = p; return m }, [db.products])

  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(today())
  const [note, setNote] = useState('')
  const [lines, setLines] = useState([]) // {productId,name,qty,price}

  const total = lines.reduce((a, l) => a + Number(l.qty) * Number(l.price), 0)
  const cogs = lines.reduce((a, l) => a + recipeUnitCost(pmap[l.productId], imap) * Number(l.qty), 0)

  const addLine = (productId) => {
    const p = products.find(x => x.id === productId)
    if (!p) return
    setLines(prev => {
      const ex = prev.find(l => l.productId === productId)
      if (ex) return prev.map(l => l.productId === productId ? { ...l, qty: l.qty + 1 } : l)
      return [...prev, { productId, name: p.name, qty: 1, price: Number(p.price) }]
    })
  }
  const setQty = (id, q) => setLines(prev => prev.map(l => l.productId === id ? { ...l, qty: Math.max(1, Number(q) || 1) } : l))
  const setPrice = (id, p) => setLines(prev => prev.map(l => l.productId === id ? { ...l, price: Number(p) || 0 } : l))
  const removeLine = (id) => setLines(prev => prev.filter(l => l.productId !== id))
  const reset = () => { setLines([]); setNote(''); setDate(today()) }

  const save = () => {
    if (lines.length === 0) { alert('Add at least one product.'); return }
    const sale = { id: uid(), date, items: lines, total, note: note.trim(), ts: new Date().toISOString() }
    update(prev => ({ ...prev, sales: [sale, ...(prev.sales || [])] }))
    if (total - cogs > 0) celebrate()
    setOpen(false); reset()
  }

  const del = (id) => {
    if (!confirm('Delete this sale?')) return
    update(prev => ({ ...prev, sales: (prev.sales || []).filter(s => s.id !== id) }))
  }

  const sales = [...(db.sales || [])].sort((a, b) => b.date.localeCompare(a.date))
  const cogsOf = (s) => (s.items || []).reduce((a, it) => a + recipeUnitCost(pmap[it.productId], imap) * Number(it.qty || 0), 0)

  return (
    <div className="theme-sales">
      <div className="page-hdr">
        <div className="page-title" style={{ color: 'var(--sales-h)' }}>Sell</div>
        <div className="page-actions">
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/bake')}><Icon name="cupcake" size={15} /> Bake first</button>
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}><Icon name="plus" size={15} /> Record Sale</button>
        </div>
      </div>

      {sales.length === 0
        ? <div className="card"><Empty icon={<Icon name="receipt" size={34} />} text="No sales yet. Record your first sale." /></div>
        : <div className="card">
          <div className="card-hdr"><div className="card-title">Sales</div><div className="card-sub">{sales.length} record(s)</div></div>
          <div className="tbl-wrap"><table>
            <thead><tr><th>Date</th><th>Items</th><th>Income</th><th>Ingredient cost</th><th>Profit</th><th></th></tr></thead>
            <tbody><ShowMore rows={sales} cols={6} render={(s) => {
              const c = cogsOf(s)
              const profit = Number(s.total) - c
              return (
                <tr key={s.id}>
                  <td>{fmtDate(s.date)}</td>
                  <td className="text-sm">{(s.items || []).map(i => `${i.name} ×${i.qty}`).join(', ') || '-'}</td>
                  <td style={{ fontWeight: 700, color: 'var(--green)' }}>{fmtMoney(s.total, currency)}</td>
                  <td className="text-sm" style={{ color: 'var(--red)' }}>{fmtMoney(c, currency)}</td>
                  <td style={{ fontWeight: 700, color: profit >= 0 ? 'var(--green)' : 'var(--red)' }}>{fmtMoney(profit, currency)}</td>
                  <td><button className="btn btn-outline btn-xs" onClick={() => del(s.id)} title="Delete"><Icon name="trash" size={14} /></button></td>
                </tr>
              )
            }} /></tbody>
          </table></div>
        </div>}

      {open && (
        <Modal title="Record a Sale" onClose={() => setOpen(false)}>
          <div className="form-grid">
            <Field label="Date"><input type="date" value={date} max={today()} onChange={e => setDate(e.target.value)} /></Field>
            <Field label="Add product">
              <select defaultValue="" onChange={e => { addLine(e.target.value); e.target.value = '' }}>
                <option value="">Select a product…</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} - {fmtMoney(p.price, currency)}</option>)}
              </select>
            </Field>
          </div>

          {products.length === 0 && <div className="insight warn mt1"><div className="insight-icon" style={{ color: 'var(--amber)' }}><Icon name="alert" size={18} /></div><div><div className="insight-title">No products yet</div><div className="insight-desc">Add products on the Products page first.</div></div></div>}

          {lines.length > 0 && (
            <div className="mt1">
              <div className="section-divider">Items</div>
              {lines.map(l => (
                <div key={l.productId} className="flex" style={{ justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid var(--border)', gap: '.5rem' }}>
                  <strong style={{ flex: 1 }}>{l.name}</strong>
                  <input type="number" min="1" value={l.qty} onChange={e => setQty(l.productId, e.target.value)} style={{ width: 60, padding: '.4rem', border: '1.5px solid var(--border)', borderRadius: 8, background: 'var(--surface)', color: 'var(--text)' }} />
                  <input type="number" min="0" value={l.price} onChange={e => setPrice(l.productId, e.target.value)} style={{ width: 88, padding: '.4rem', border: '1.5px solid var(--border)', borderRadius: 8, background: 'var(--surface)', color: 'var(--text)' }} />
                  <span style={{ minWidth: 84, textAlign: 'right', fontWeight: 700 }}>{fmtMoney(l.qty * l.price, currency)}</span>
                  <button className="btn btn-outline btn-xs" onClick={() => removeLine(l.productId)} title="Remove"><Icon name="x" size={14} /></button>
                </div>
              ))}
              <div className="metrics mt1" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <div><div className="metric-label">Income</div><div className="metric-val" style={{ color: 'var(--green)' }}>{fmtMoney(total, currency)}</div></div>
                <div><div className="metric-label">Ingredient cost</div><div className="metric-val" style={{ color: 'var(--red)' }}>{fmtMoney(cogs, currency)}</div></div>
                <div><div className="metric-label">Profit</div><div className="metric-val" style={{ color: total - cogs >= 0 ? 'var(--green)' : 'var(--red)' }}>{fmtMoney(total - cogs, currency)}</div></div>
              </div>
            </div>
          )}

          <div className="mt1"><Field label="Note (optional)"><input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Walk-in customer" /></Field></div>

          <div className="modal-actions">
            <button className="btn btn-primary" onClick={save}>Save Sale</button>
            <button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}