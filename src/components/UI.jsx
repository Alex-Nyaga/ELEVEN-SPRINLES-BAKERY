import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'

export function Modal({ title, onClose, children, size }) {
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const width = size === 'lg' ? 'min(940px, 96vw)' : size === 'sm' ? 'min(420px, 96vw)' : undefined

  return createPortal(
    <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={width ? { maxWidth: width } : undefined}>
        <button className="modal-close" onClick={onClose}><Icon name="x" size={16} /></button>
        {title && <div className="modal-title">{title}</div>}
        {children}
      </div>
    </div>,
    document.body
  )
}

export function Stat({ label, value, sub, accent, color }) {
  return (
    <div className="stat accent" style={{ '--accent-color': accent || 'var(--brand)' }}>
      <div className="stat-label">{label}</div>
      <div className="stat-val" style={color ? { color } : undefined}>{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

export function Empty({ icon = <Icon name="box" size={34} />, text = 'Nothing here yet.' }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div>{text}</div>
}

export function Field({ label, children, full }) {
  return (
    <div className={'fg' + (full ? ' fg-full' : '')}>
      <label>{label}</label>
      {children}
    </div>
  )
}