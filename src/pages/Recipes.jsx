import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Modal, Empty, Field } from '../components/UI'
import ShowMore from '../components/ShowMore'
import Icon from '../components/Icon'

export default function Recipes() {
  const { db, update, uid } = useApp()
  const recipes = db.recipes || []

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [preview, setPreview] = useState(null)
  const [form, setForm] = useState({ name: '', photo: '', fileName: '', notes: '', ingredients: [] })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const reset = () => { setForm({ name: '', photo: '', fileName: '', notes: '', ingredients: [] }); setEditing(null) }
  const openAdd = () => { reset(); setOpen(true) }
  const openEdit = (r) => { setEditing(r.id); setForm({ name: r.name, photo: r.photo || '', fileName: r.fileName || '', notes: r.notes || '', ingredients: r.ingredients || [] }); setOpen(true) }

  const addLine = () => setForm(f => ({ ...f, ingredients: [...f.ingredients, { name: '', qty: '', unit: '' }] }))
  const setLine = (i, k, v) => setForm(f => ({ ...f, ingredients: f.ingredients.map((l, idx) => idx === i ? { ...l, [k]: v } : l) }))
  const removeLine = (i) => setForm(f => ({ ...f, ingredients: f.ingredients.filter((_, idx) => idx !== i) }))

  const onPhoto = (file) => {
    if (!file) return
    const isImg = file.type.startsWith('image/')
    const r = new FileReader()
    r.onload = e => setForm(f => ({ ...f, photo: e.target.result, fileName: file.name, isImage: isImg }))
    r.readAsDataURL(file)
  }

  const save = () => {
    if (!form.name.trim()) { alert('Recipe name is required.'); return }
    const obj = {
      id: editing || uid(),
      name: form.name.trim(),
      photo: form.photo || null,
      fileName: form.fileName || '',
      isImage: form.isImage || false,
      notes: form.notes.trim(),
      ingredients: form.ingredients.filter(l => l.name.trim()),
      createdAt: editing ? (recipes.find(r => r.id === editing)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
    }
    update(prev => {
      const list = prev.recipes || []
      const exists = list.findIndex(r => r.id === obj.id)
      return { ...prev, recipes: exists > -1 ? list.map(r => r.id === obj.id ? { ...r, ...obj } : r) : [obj, ...list] }
    })
    setOpen(false); reset()
  }

  const del = (id) => {
    if (!confirm('Delete this recipe?')) return
    update(prev => ({ ...prev, recipes: (prev.recipes || []).filter(r => r.id !== id) }))
  }

  const viewFile = (r) => {
    if (!r.photo) return
    setPreview(r)
  }
  const downloadFile = (r) => {
    if (!r.photo) return
    const a = document.createElement('a')
    a.href = r.photo
    a.download = r.fileName || 'recipe'
    a.click()
  }

  return (
    <div className="theme-product">
      <div className="page-hdr">
        <div className="page-title" style={{ color: 'var(--product-h)' }}>Recipe Book</div>
        <div className="page-actions"><button className="btn btn-primary btn-sm" onClick={openAdd}><Icon name="plus" size={15} /> Save Recipe</button></div>
      </div>

      {recipes.length === 0
        ? <div className="card"><Empty icon={<Icon name="book" size={34} />} text="No saved recipes yet. Add your cake recipes and photos." /></div>
        : <ul className="list">
          <ShowMore as="li" rows={recipes} render={(r) => (
            <li key={r.id}>
              {r.photo && r.isImage
                ? <img src={r.photo} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                : <span className="notif-icon" style={{ background: 'var(--product-l)', color: 'var(--product-h)' }}><Icon name={r.photo ? 'receipt' : 'book'} size={18} /></span>}
              <div className="li-main">
                <div className="li-title">{r.name}</div>
                <div className="li-sub">{r.ingredients?.length || 0} ingredient(s){r.fileName ? ' · ' + r.fileName : ''}{r.notes ? ' · ' + r.notes : ''}</div>
              </div>
              <div className="flex" style={{ gap: '.4rem' }}>
                {r.photo && <button className="btn btn-outline btn-xs" onClick={() => viewFile(r)} title="Open"><Icon name="eye" size={14} /></button>}
                {r.photo && <button className="btn btn-outline btn-xs" onClick={() => downloadFile(r)} title="Download"><Icon name="download" size={14} /></button>}
                <button className="btn btn-outline btn-xs" onClick={() => openEdit(r)} title="Edit"><Icon name="edit" size={14} /></button>
                <button className="btn btn-outline btn-xs" onClick={() => del(r.id)} title="Delete"><Icon name="trash" size={14} /></button>
              </div>
            </li>
          )} />
        </ul>}

      {open && (
        <Modal title={editing ? 'Edit Recipe' : 'Save a Recipe'} onClose={() => setOpen(false)}>
          <div className="form-grid">
            <div className="fg fg-full"><label>Recipe Name *</label><input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Grandma's Vanilla Cake" /></div>
            <div className="fg fg-full">
              <label>Photo or Document (Word, PDF, image)</label>
              <input type="file" accept=".doc,.docx,.pdf,image/*" onChange={e => onPhoto(e.target.files?.[0])} />
              {form.photo && (form.isImage
                ? <img src={form.photo} alt="" style={{ width: 96, height: 96, borderRadius: 10, objectFit: 'cover', marginTop: '.4rem' }} />
                : <div className="badge bg-blue" style={{ marginTop: '.4rem' }}>📎 {form.fileName}</div>)}
            </div>
          </div>

          <div className="section-divider">Ingredients</div>
          {form.ingredients.map((l, i) => (
            <div key={i} className="flex" style={{ gap: '.5rem', marginBottom: '.5rem', alignItems: 'flex-end' }}>
              <div className="fg" style={{ flex: 1 }}><label>Ingredient</label><input value={l.name} onChange={e => setLine(i, 'name', e.target.value)} placeholder="e.g. Flour" /></div>
              <div className="fg" style={{ width: 90 }}><label>Qty</label><input value={l.qty} onChange={e => setLine(i, 'qty', e.target.value)} placeholder="0" /></div>
              <div className="fg" style={{ width: 80 }}><label>Unit</label><input value={l.unit} onChange={e => setLine(i, 'unit', e.target.value)} placeholder="g" /></div>
              <button className="btn btn-outline btn-sm" onClick={() => removeLine(i)} title="Remove"><Icon name="x" size={14} /></button>
            </div>
          ))}
          <button className="btn btn-outline btn-sm mt1" onClick={addLine}><Icon name="plus" size={14} /> Add ingredient</button>

          <div className="mt1"><Field label="Notes (optional)"><textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Steps, tips, oven temp…" /></Field></div>

          <div className="modal-actions">
            <button className="btn btn-primary" onClick={save}>Save Recipe</button>
            <button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </Modal>
      )}

      {preview && (
        <Modal title={preview.name} size="lg" onClose={() => setPreview(null)}>
          {preview.photo && (preview.isImage
            ? <img src={preview.photo} alt="" style={{ maxWidth: '100%', borderRadius: 10, display: 'block', margin: '0 auto' }} />
            : (preview.fileName || '').toLowerCase().endsWith('.pdf')
              ? <iframe src={preview.photo} title="preview" style={{ width: '100%', height: '70vh', border: 'none', borderRadius: 10 }} />
              : <div className="empty-state"><div className="empty-icon">📄</div>Preview not available for this file type. Download it to view.</div>)}

          {preview.ingredients?.length > 0 && (
            <>
              <div className="section-divider">Ingredients</div>
              <div className="tbl-wrap"><table>
                <thead><tr><th>Ingredient</th><th>Qty</th><th>Unit</th></tr></thead>
                <tbody>{preview.ingredients.map((l, i) => (
                  <tr key={i}><td>{l.name}</td><td>{l.qty || '-'}</td><td>{l.unit || '-'}</td></tr>
                ))}</tbody>
              </table></div>
            </>
          )}

          {preview.notes && (
            <>
              <div className="section-divider">Description / Notes</div>
              <p className="text-sm" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{preview.notes}</p>
            </>
          )}

          <div className="modal-actions">
            {preview.photo && <button className="btn btn-primary" onClick={() => downloadFile(preview)}>Download</button>}
          </div>
        </Modal>
      )}
    </div>
  )
}