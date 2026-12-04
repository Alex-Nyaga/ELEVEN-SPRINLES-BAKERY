import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Modal, Empty, Field } from '../components/UI'
import ShowMore from '../components/ShowMore'
import Icon from '../components/Icon'
import SelectOther from '../components/SelectOther'
import { fmtMoney, fmtDate, today } from '../lib/utils'
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../lib/constants'

export default function Expenses() {
  const { db, update, uid } = useApp()
  const currency = db.settings?.currency || 'KES'
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ date: today(), category: 'Rent', amount: '', desc: '', paymentMethod: 'Cash' })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const reset = () => setForm({ date: today(), category: 'Rent', amount: '', desc: '', paymentMethod: 'Cash' })

  const save = () => {
    if (!form.amount || Number(form.amount) <= 0) { alert('Enter a valid amount.'); return }
    const exp = { id: uid(), ...form, amount: Number(form.amount) }
    update(prev => ({ ...prev, expenses: [exp, ...(prev.expenses || [])] }))
    setOpen(false); reset()
  }

  const del = (id) => {
    if (!confirm('Delete this expense?')) return
    update(prev => ({ ...prev, expenses: (prev.expenses || []).filter(e => e.id !== id) }))
  }

  const expenses = [...(db.expenses || [])].sort((a, b) => b.date.localeCompare(a.date))
  const total = expenses.reduce((a, b) => a + Number(b.amount || 0), 0)

  // Category breakdown
  const byCat = {}
  for (const e of expenses) byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0)

  return (
    <div className="theme-expense">
      <div className="page-hdr">
        <div className="page-title" style={{ color: 'var(--expense-h)' }}>Operating Cost</div>
        <div className="page-actions"><button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}><Icon name="plus" size={15} /> Add Expense</button></div>
      </div>

      <div className="metrics" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div>
          <div className="metric-label">Total Expenses</div>
          <div className="metric-val" style={{ color: 'var(--red)' }}>{fmtMoney(total, currency)}</div>
          <div className="metric-sub">{expenses.length} record(s)</div>
        </div>
        <div>
          <div className="metric-label">Categories Used</div>
          <div className="metric-val">{Object.keys(byCat).length}</div>
        </div>
      </div>

      {Object.keys(byCat).length > 0 && (
        <div className="card">
          <div className="card-hdr"><div className="card-title">Breakdown by Category</div></div>
          <div className="tbl-wrap"><table>
            <thead><tr><th>Category</th><th>Amount</th><th>% of total</th></tr></thead>
            <tbody>{Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => (
              <tr key={cat}>
                <td>{cat}</td>
                <td>{fmtMoney(amt, currency)}</td>
                <td><div className="flex"><div className="prog-bar" style={{ flex: 1, minWidth: 60 }}><div className="prog-fill" style={{ width: (total > 0 ? amt / total * 100 : 0) + '%', background: 'var(--expense-m)' }} /></div><span className="text-sm">{total > 0 ? (amt / total * 100).toFixed(1) : 0}%</span></div></td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
      )}

      <div className="card">
        <div className="card-hdr"><div className="card-title">All Expenses</div><div className="card-sub">{expenses.length} record(s)</div></div>
        {expenses.length === 0
          ? <Empty icon={<Icon name="expense" size={34} />} text="No expenses recorded yet." />
          : <div className="tbl-wrap"><table>
            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Payment</th><th>Amount</th><th></th></tr></thead>
            <tbody><ShowMore rows={expenses} cols={6} render={(e) => (
              <tr key={e.id}>
                <td>{fmtDate(e.date)}</td>
                <td><span className="badge bg-red">{e.category}</span></td>
                <td className="text-sm">{e.desc || '-'}</td>
                <td className="text-sm text-muted">{e.paymentMethod || '-'}</td>
                <td style={{ fontWeight: 700, color: 'var(--red)' }}>{fmtMoney(e.amount, currency)}</td>
                <td><button className="btn btn-outline btn-xs" onClick={() => del(e.id)} title="Delete"><Icon name="trash" size={14} /></button></td>
              </tr>
            )} /></tbody>
          </table></div>}
      </div>

      {open && (
        <Modal title="Add Expense" onClose={() => setOpen(false)}>
          <div className="form-grid">
            <Field label="Date"><input type="date" value={form.date} max={today()} onChange={e => set('date', e.target.value)} /></Field>
            <Field label="Category">
              <SelectOther value={form.category} onChange={v => set('category', v)} options={EXPENSE_CATEGORIES} otherLabel="Other category…" />
            </Field>
            <Field label="Amount"><input type="number" min="0" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0" /></Field>
            <Field label="Payment Method">
              <SelectOther value={form.paymentMethod} onChange={v => set('paymentMethod', v)} options={PAYMENT_METHODS} otherLabel="Other method…" />
            </Field>
            <div className="fg fg-full"><label>Description</label><input value={form.desc} onChange={e => set('desc', e.target.value)} placeholder="e.g. Flour 50kg" /></div>
          </div>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={save}>Save Expense</button>
            <button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}