import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Icon from '../components/Icon'
import { Modal } from '../components/UI'
import { fmtMoney, fmtDate, today, ingMap, saleCOGS, suggestedRestock, isEnding, depletionPct } from '../lib/utils'
import { exportFinancePDF, exportStockUsedPDF, exportSalesPDF, exportFullPDF, defaultRange } from '../lib/pdf'

export default function Dashboard() {
  const { db, ledger } = useApp()
  const navigate = useNavigate()
  const [downloadOpen, setDownloadOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [dlFrom, setDlFrom] = useState(defaultRange().from)
  const [dlTo, setDlTo] = useState(defaultRange().to)
  const t = today()
  const mk = t.slice(0, 7)
  const currency = db.settings?.currency || 'KES'
  const imap = ingMap(db)

  const s = useMemo(() => {
    const sales = db.sales || []
    const todays = sales.filter(x => x.date === t)
    const month = sales.filter(x => x.date.slice(0, 7) === mk)
    const rev = (arr) => arr.reduce((a, b) => a + Number(b.total || 0), 0)
    const cogsOf = (arr) => arr.reduce((a, b) => a + saleCOGS(b, db.products, imap), 0)
    const bakes = db.bakes || []
    const bakedToday = bakes.filter(b => b.date === t).reduce((a, b) => a + Number(b.qty || 0), 0)
    const bakedMonth = bakes.filter(b => b.date.slice(0, 7) === mk).reduce((a, b) => a + Number(b.qty || 0), 0)
    const purchasesMonth = (db.purchases || []).filter(p => p.date.slice(0, 7) === mk).reduce((a, b) => a + Number(b.total || 0), 0)
    return {
      todayRev: rev(todays), todayProfit: rev(todays) - cogsOf(todays), todayCount: todays.length,
      monthRev: rev(month), monthProfit: rev(month) - cogsOf(month),
      bakedToday, bakedMonth, purchasesMonth,
    }
  }, [db, t, mk, imap])

  const lowStock = (db.ingredients || []).filter(i => Number(i.qty) <= Number(i.reorderLevel || 0))
  const recent = ledger.slice(0, 7)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const ownerName = db.settings?.ownerName || 'Owner'

  // Best sellers this month
  const bestSellers = useMemo(() => {
    const map = {}
    for (const sale of db.sales || []) {
      if (sale.date.slice(0, 7) !== mk) continue
      for (const it of sale.items || []) map[it.name] = (map[it.name] || 0) + Number(it.qty || 0)
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [db.sales, mk])

  return (
    <div>
      <div className="page-hdr">
        <div>
          <div className="page-title">{greeting}, {ownerName}</div>
          <div className="page-sub">{new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-outline btn-sm" onClick={() => setDownloadOpen(true)}><Icon name="download" size={15} /> Download</button>
        </div>
      </div>

      {/* Today */}
      <div className="metrics">
        <div><div className="metric-label">Sales Today</div><div className="metric-val" style={{ color: 'var(--green)' }}>{fmtMoney(s.todayRev, currency)}</div><div className="metric-sub">{s.todayCount} sale(s)</div></div>
        <div><div className="metric-label">Profit Today</div><div className="metric-val" style={{ color: s.todayProfit >= 0 ? 'var(--green)' : 'var(--red)' }}>{fmtMoney(s.todayProfit, currency)}</div><div className="metric-sub">after ingredient cost</div></div>
        <div><div className="metric-label">Baked Today</div><div className="metric-val">{s.bakedToday}</div><div className="metric-sub">units</div></div>
        <div><div className="metric-label">To Buy</div><div className="metric-val" style={{ color: lowStock.length ? 'var(--red)' : 'var(--green)' }}>{lowStock.length}</div><div className="metric-sub">running low</div></div>
      </div>

      {/* This month */}
      <div className="metrics">
        <div><div className="metric-label">Income · month</div><div className="metric-val" style={{ color: 'var(--green)' }}>{fmtMoney(s.monthRev, currency)}</div></div>
        <div><div className="metric-label">Profit · month</div><div className="metric-val" style={{ color: s.monthProfit >= 0 ? 'var(--green)' : 'var(--red)' }}>{fmtMoney(s.monthProfit, currency)}</div></div>
        <div><div className="metric-label">Baked · month</div><div className="metric-val">{s.bakedMonth}</div><div className="metric-sub">units</div></div>
        <div><div className="metric-label">Spent on ingredients</div><div className="metric-val">{fmtMoney(s.purchasesMonth, currency)}</div><div className="metric-sub">this month</div></div>
      </div>

      {/* What's ending */}
      {lowStock.length > 0 && (
        <>
          <div className="section-head">What's ending - buy soon</div>
          <ul className="list">
            {lowStock.slice(0, 6).map(i => (
              <li key={i.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/ingredients')}>
                <span className="notif-icon" style={{ background: 'var(--amber-l)', color: 'var(--amber)' }}><Icon name="box" size={16} /></span>
                <div className="li-main">
                  <div className="li-title">{i.name}</div>
                  <div className="li-sub">{i.qty} {i.unit} left · reorder at {i.reorderLevel}</div>
                </div>
                <span className="badge bg-amber">buy ~{suggestedRestock(i)} {i.unit}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Best sellers */}
      {bestSellers.length > 0 && (
        <>
          <div className="section-head">Best sellers - this month</div>
          <ul className="list">
            {bestSellers.map(([name, qty], idx) => (
              <li key={name}>
                <span className="notif-icon" style={{ background: 'var(--accent-l)', color: 'var(--accent)' }}><span style={{ fontWeight: 800 }}>{idx + 1}</span></span>
                <div className="li-main"><div className="li-title">{name}</div></div>
                <div className="li-end">{qty} sold</div>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Recent activity */}
      <div className="section-head">Recent activity</div>
      {recent.length === 0
        ? <p className="text-muted text-sm" style={{ padding: '.5rem 0' }}>Nothing yet. Buy ingredients, bake, and sell to see it here.</p>
        : <ul className="list">
          {recent.map(r => (
            <li key={r.id}>
              <span className="notif-icon" style={{ background: r.type === 'income' ? 'var(--green-l)' : 'var(--red-l)', color: r.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                <Icon name={r.type === 'income' ? 'trend' : 'expense'} size={16} />
              </span>
              <div className="li-main">
                <div className="li-title">{r.desc}</div>
                <div className="li-sub">{fmtDate(r.date)} · {r.category}</div>
              </div>
              <div className="li-end" style={{ color: r.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                {r.type === 'income' ? '+' : '-'}{fmtMoney(r.amount, currency)}
              </div>
            </li>
          ))}
        </ul>}

      {downloadOpen && (
        <Modal title="What do you want to download?" onClose={() => setDownloadOpen(false)}>
          <div className="filter-bar" style={{ borderBottom: 'none', paddingBottom: '.4rem' }}>
            <div className="fg"><label>From</label><input type="date" value={dlFrom} max={today()} onChange={e => setDlFrom(e.target.value)} /></div>
            <div className="fg"><label>To</label><input type="date" value={dlTo} max={today()} onChange={e => setDlTo(e.target.value)} /></div>
            <button className="btn btn-outline btn-sm" onClick={() => { setDlFrom(''); setDlTo(''); }}>Clear dates</button>
          </div>
          <p className="text-sm text-muted mb1">Choose a report. Each downloads as a PDF.</p>
          <ul className="list">
            <li style={{ cursor: 'pointer' }} onClick={() => run('finance')}>
              <span className="notif-icon" style={{ background: 'var(--green-l)', color: 'var(--green)' }}><Icon name="wallet" size={16} /></span>
              <div className="li-main"><div className="li-title">All finance</div><div className="li-sub">Income, expenses & profit (this month)</div></div>
              <Icon name="chevron" size={16} style={{ color: 'var(--faint)' }} />
            </li>
            <li style={{ cursor: 'pointer' }} onClick={() => run('stock')}>
              <span className="notif-icon" style={{ background: 'var(--stock-l)', color: 'var(--stock-h)' }}><Icon name="box" size={16} /></span>
              <div className="li-main"><div className="li-title">Stock used</div><div className="li-sub">Ingredients used & what to buy</div></div>
              <Icon name="chevron" size={16} style={{ color: 'var(--faint)' }} />
            </li>
            <li style={{ cursor: 'pointer' }} onClick={() => run('sales')}>
              <span className="notif-icon" style={{ background: 'var(--sales-l)', color: 'var(--sales-h)' }}><Icon name="receipt" size={16} /></span>
              <div className="li-main"><div className="li-title">Number of sales</div><div className="li-sub">How many you sold & for how much</div></div>
              <Icon name="chevron" size={16} style={{ color: 'var(--faint)' }} />
            </li>
            <li style={{ cursor: 'pointer' }} onClick={() => run('full')}>
              <span className="notif-icon" style={{ background: 'var(--accent-l)', color: 'var(--accent)' }}><Icon name="book" size={16} /></span>
              <div className="li-main"><div className="li-title">Whole report</div><div className="li-sub">Everything - finance, stock, sales, expenses</div></div>
              <Icon name="chevron" size={16} style={{ color: 'var(--faint)' }} />
            </li>
          </ul>
          {busy && <div className="text-sm text-muted mt1">Preparing PDF…</div>}
        </Modal>
      )}
    </div>
  )

  async function run(kind) {
    setBusy(true)
    const from = dlFrom || '0000-01-01'
    const to = dlTo || today()
    try {
      if (kind === 'finance') await exportFinancePDF(db, from, to)
      else if (kind === 'stock') await exportStockUsedPDF(db, from, to)
      else if (kind === 'sales') await exportSalesPDF(db, from, to)
      else await exportFullPDF(db, from, to)
      setDownloadOpen(false)
    } catch (e) {
      alert('Could not create PDF: ' + (e?.message || e))
    } finally {
      setBusy(false)
    }
  }
}