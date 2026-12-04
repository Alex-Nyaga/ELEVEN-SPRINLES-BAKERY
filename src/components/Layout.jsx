import { useMemo, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { NAV } from '../lib/nav'
import Icon from './Icon'
import { isEnding, depletionPct } from '../lib/utils'

function buildAlerts(db) {
  const alerts = []
  for (const ing of db.ingredients || []) {
    if (isEnding(ing)) {
      alerts.push({
        type: 'warn', icon: 'box',
        title: `${ing.name} is ${Math.round(depletionPct(ing) * 100)}% used up`,
        text: `${ing.qty} ${ing.unit || ''} left of ${ing.capacity || '?'} ${ing.unit || ''}. Time to buy more.`,
      })
    } else if (Number(ing.qty) <= Number(ing.reorderLevel || 0)) {
      alerts.push({
        type: 'warn', icon: 'box',
        title: `Low stock: ${ing.name}`,
        text: `${ing.qty} ${ing.unit || ''} left (reorder at ${ing.reorderLevel}).`,
      })
    }
  }
  for (const p of db.products || []) {
    if (p.active !== false && Number(p.price) <= 0) {
      alerts.push({ type: 'alert', icon: 'cupcake', title: `No price: ${p.name}`, text: 'Set a selling price.' })
    }
  }
  return alerts
}

export default function Layout() {
  const { user, logout, db, theme, toggleTheme } = useApp()
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const alerts = useMemo(() => buildAlerts(db), [db])

  const doLogout = () => { logout(); navigate('/login') }

  return (
    <div className="app">
      <header>
        <div className="icon-btn menu-btn" onClick={() => setNavOpen(o => !o)} title="Menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </div>
        <div className="hdr-logo" onClick={() => navigate('/dashboard')}>
          <img src="/logo.jpg" alt="Eleven Sprinkles" />
          <div className="hdr-name">Eleven Sprinkles<small>Bakery Manager</small></div>
        </div>
        <div className="hdr-spacer" />
        <div className="hdr-owner">
          <div style={{ fontWeight: 700 }}>{db.settings?.ownerName || user?.name}</div>
          <div>{db.settings?.bakeryName}</div>
        </div>
        <div className="notif-badge icon-btn" onClick={() => setNotifOpen(o => !o)} title="Notifications">
          <Icon name="bell" size={18} />
          {alerts.length > 0 && <div className="notif-dot" />}
        </div>
        <div className="icon-btn" onClick={toggleTheme} title="Toggle theme">
          <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={18} />
        </div>
        <div className="icon-btn" onClick={doLogout} title="Sign out">
          <Icon name="logout" size={18} />
        </div>
      </header>

      <div className={'notif-panel' + (notifOpen ? ' open' : '')}>
        <div className="notif-header">Notifications <span className="badge bg-accent">{alerts.length}</span></div>
        {alerts.length === 0
          ? <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)', fontSize: '.85rem' }}>All clear</div>
          : alerts.map((n, i) => (
            <div className="notif-item" key={i}>
              <div className="notif-icon" style={{ background: n.type === 'alert' ? 'var(--red-l)' : 'var(--amber-l)', color: n.type === 'alert' ? 'var(--red)' : 'var(--amber)' }}><Icon name={n.icon} size={16} /></div>
              <div className="notif-body">
                <div className="notif-title">{n.title}</div>
                <div className="notif-text">{n.text}</div>
              </div>
            </div>
          ))}
      </div>

      <div className={'nav-overlay' + (navOpen ? ' open' : '')} onClick={() => setNavOpen(false)}></div>
      <div className="app-body">
        <nav id="sidenav" className={navOpen ? 'open' : ''}>
          {NAV.map(group => (
            <div key={group.section}>
              <div className="nav-section">{group.section}</div>
              {group.items.map(it => (
                <NavLink
                  key={it.id}
                  to={'/' + it.id}
                  className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '') + (it.mobileOnly ? ' mobile-only' : '')}
                  style={{ '--active-color': it.color }}
                >
                  <span className="nav-ico" style={{ color: it.color }}><Icon name={it.icon} size={17} /></span>
                  <span className="label">{it.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <main><Outlet /></main>
      </div>
    </div>
  )
}