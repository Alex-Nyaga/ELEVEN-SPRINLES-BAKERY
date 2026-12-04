import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Field } from '../components/UI'
import Icon from '../components/Icon'

const CURRENCIES = [
  ['KES', 'KES - Kenyan Shilling'], ['USD', 'USD - US Dollar'], ['EUR', 'EUR - Euro'],
  ['GBP', 'GBP - British Pound'], ['UGX', 'UGX - Ugandan Shilling'], ['TZS', 'TZS - Tanzanian Shilling'],
]

export default function Settings() {
  const { db, update, user } = useApp()
  const s = db.settings || {}
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    bakeryName: s.bakeryName || '',
    ownerName: s.ownerName || '',
    currency: s.currency || 'KES',
    phone: s.phone || '',
    address: s.address || '',
    lowStockAlerts: s.lowStockAlerts !== false,
  })
  const [saved, setSaved] = useState(false)

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setSaved(false) }

  const startEdit = () => { setForm({ ...form, lowStockAlerts: s.lowStockAlerts !== false }); setEditing(true) }

  const save = () => {
    update(prev => ({ ...prev, settings: { ...prev.settings, ...form } }))
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const currencyLabel = (CURRENCIES.find(c => c[0] === s.currency) || [s.currency])[1]

  return (
    <div>
      <div className="page-hdr">
        <div>
          <div className="page-title">Settings</div>
          <div className="page-sub">Bakery details, preferences & data</div>
        </div>
      </div>

      <div className="card">
        <div className="card-hdr">
          <div className="card-title"><span className="flex" style={{ gap: '.4rem' }}><Icon name="home" size={16} /> Bakery Details</span></div>
          <div className="flex" style={{ gap: '.5rem' }}>
            {saved && <span className="badge bg-green">Saved</span>}
            {!editing && <button className="btn btn-outline btn-xs" onClick={startEdit}><Icon name="edit" size={14} /> Edit</button>}
          </div>
        </div>

        {editing ? (
          <>
            <div className="form-grid">
              <div className="fg fg-full"><label>Bakery Name</label><input value={form.bakeryName} onChange={e => set('bakeryName', e.target.value)} /></div>
              <Field label="Owner Name"><input value={form.ownerName} onChange={e => set('ownerName', e.target.value)} /></Field>
              <Field label="Currency">
                <select value={form.currency} onChange={e => set('currency', e.target.value)}>
                  {CURRENCIES.map(c => <option key={c[0]} value={c[0]}>{c[1]}</option>)}
                </select>
              </Field>
              <Field label="Phone"><input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+254…" /></Field>
              <div className="fg fg-full"><label>Address</label><input value={form.address} onChange={e => set('address', e.target.value)} /></div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-primary" onClick={save}>Save Settings</button>
              <button className="btn btn-outline" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </>
        ) : (
          <div className="tbl-wrap"><table>
            <tbody>
              <tr><td className="text-muted" style={{ width: 140 }}>Bakery Name</td><td><strong>{s.bakeryName || '-'}</strong></td></tr>
              <tr><td className="text-muted">Owner Name</td><td>{s.ownerName || '-'}</td></tr>
              <tr><td className="text-muted">Currency</td><td>{currencyLabel}</td></tr>
              <tr><td className="text-muted">Phone</td><td>{s.phone || '-'}</td></tr>
              <tr><td className="text-muted">Address</td><td>{s.address || '-'}</td></tr>
            </tbody>
          </table></div>
        )}
      </div>

      <div className="card">
        <div className="card-hdr"><div className="card-title"><span className="flex" style={{ gap: '.4rem' }}><Icon name="receipt" size={16} /> Account</span></div></div>
        <div className="tbl-wrap"><table>
          <tbody>
            <tr><td className="text-muted" style={{ width: 140 }}>Name</td><td><strong>{user?.name}</strong></td></tr>
            <tr><td className="text-muted">Username</td><td>{user?.username}</td></tr>
            <tr><td className="text-muted">Role</td><td><span className="badge bg-accent">{user?.role}</span></td></tr>
          </tbody>
        </table></div>
        <div className="text-sm text-muted mt1">Supabase authentication & cloud sync will be connected later. Data is currently stored locally in your browser.</div>
      </div>
    </div>
  )
}