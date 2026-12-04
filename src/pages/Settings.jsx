import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Field } from '../components/UI'
import Icon from '../components/Icon'

const CURRENCIES = [
  ['KES', 'KES - Kenyan Shilling'], ['USD', 'USD - US Dollar'], ['EUR', 'EUR - Euro'],
  ['GBP', 'GBP - British Pound'], ['UGX', 'UGX - Ugandan Shilling'], ['TZS', 'TZS - Tanzanian Shilling'],
]

export default function Settings() {
  const { db, update, user, changePassword } = useApp()
  const s = db.settings || {}
  const [editing, setEditing] = useState(false)
  const [cp, setCp] = useState({ current: '', next: '', confirm: '', msg: '', ok: false })
  const updCp = (k, v) => setCp(o => ({ ...o, [k]: v, msg: '' }))

  const installApp = async () => {
    const p = window.__installPrompt
    if (!p) { alert('To install:\n• Chrome/Edge: menu → Install app\n• iPhone (Safari): Share → Add to Home Screen'); return }
    p.prompt()
    await p.userChoice
    window.__installPrompt = null
  }

  const submitPassword = async () => {
    if (!cp.next || cp.next.length < 6) { setCp(o => ({ ...o, ok: false, msg: 'New password must be at least 6 characters.' })); return }
    if (cp.next !== cp.confirm) { setCp(o => ({ ...o, ok: false, msg: 'New passwords do not match.' })); return }
    const res = await changePassword(cp.current, cp.next)
    if (res.ok) setCp({ current: '', next: '', confirm: '', ok: true, msg: 'Password updated.' })
    else setCp(o => ({ ...o, ok: false, msg: res.error || 'Could not update password.' }))
  }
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
              <Field label="Phone"><input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+254â€¦" /></Field>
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
        <div className="card-hdr"><div className="card-title"><span className="flex" style={{ gap: '.4rem' }}><Icon name="lock" size={16} /> Change Password</span></div></div>
        <div className="form-grid">
          <div className="fg fg-full"><label>Current Password</label><input type="password" value={cp.current} onChange={e => updCp('current', e.target.value)} autoComplete="current-password" /></div>
          <Field label="New Password"><input type="password" value={cp.next} onChange={e => updCp('next', e.target.value)} autoComplete="new-password" /></Field>
          <Field label="Confirm New Password"><input type="password" value={cp.confirm} onChange={e => updCp('confirm', e.target.value)} autoComplete="new-password" /></Field>
        </div>
        {cp.msg && <div className={'insight ' + (cp.ok ? 'ok' : 'alert') + ' mt1'}><div className="insight-icon"><Icon name={cp.ok ? 'check' : 'alert'} size={18} /></div><div><div className="insight-title">{cp.msg}</div></div></div>}
        <div className="modal-actions">
          <button className="btn btn-primary" onClick={submitPassword}>Update Password</button>
        </div>
      </div>

      <div className="card">
        <div className="card-hdr"><div className="card-title"><span className="flex" style={{ gap: '.4rem' }}><Icon name="download" size={16} /> Install App</span></div></div>
        <div className="text-sm text-muted mb1">Install Eleven Sprinkles on your phone or laptop for one-tap access.</div>
        <button className="btn btn-primary" onClick={installApp}>Install app</button>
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
