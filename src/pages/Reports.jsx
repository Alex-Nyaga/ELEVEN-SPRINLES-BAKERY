import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Chart from 'chart.js/auto'
import { useApp } from '../context/AppContext'
import Icon from '../components/Icon'
import ShowMore from '../components/ShowMore'
import { Modal, Field } from '../components/UI'
import { exportCSV } from '../lib/pdf'
import {
  fmtMoney, monthKey, monthLabel, today, suggestedRestock,
} from '../lib/utils'

async function toDataURL(url) {
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    return await new Promise(resolve => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(blob) })
  } catch { return null }
}

export default function Reports() {
  const { db, theme } = useApp()
  const navigate = useNavigate()
  const currency = db.settings?.currency || 'KES'
  const [from, setFrom] = useState(today().slice(0, 8) + '01') // first of month
  const [to, setTo] = useState(today())
  const canvasRef = useRef(null)
  const chartRef = useRef(null)
  const buyRef = useRef(null)
  const buyChartRef = useRef(null)
  const [exporting, setExporting] = useState(false)
  const [csvOpen, setCsvOpen] = useState(false)
  const [csvFrom, setCsvFrom] = useState(from)
  const [csvTo, setCsvTo] = useState(to)

  const effFrom = from || '0000-01-01'
  const effTo = to || today()
  const allTime = !from && !to

  const sales = (db.sales || []).filter(s => s.date >= effFrom && s.date <= effTo)
  const purchases = (db.purchases || []).filter(p => p.date >= effFrom && p.date <= effTo)
  const expenses = (db.expenses || []).filter(e => e.date >= effFrom && e.date <= effTo)

  const income = sales.reduce((a, b) => a + Number(b.total || 0), 0)
  const expense = purchases.reduce((a, b) => a + Number(b.total || 0), 0)
    + expenses.reduce((a, b) => a + Number(b.amount || 0), 0)
  const profit = income - expense

  // Income activities (sales) and expense activities (purchases + operating costs)
  const incomeActivities = [...sales].sort((a, b) => b.date.localeCompare(a.date))
  const expenseActivities = [
    ...purchases.map(p => ({ id: 'P' + p.id, date: p.date, category: 'Ingredients', desc: `Bought ingredient (${p.qty})`, amount: Number(p.total || 0) })),
    ...expenses.map(e => ({ id: 'E' + e.id, date: e.date, category: e.category || 'Other', desc: e.desc || '-', amount: Number(e.amount || 0) })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  // Daily buckets over the period (all-time charts use the last 30 days)
  const chartFrom = allTime ? new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10) : effFrom
  const daily = useMemo(() => {
    const buckets = []
    const d = new Date(chartFrom + 'T12:00:00')
    const end = new Date(effTo + 'T12:00:00')
    while (d <= end) { buckets.push(d.toISOString().slice(0, 10)); d.setDate(d.getDate() + 1) }
    if (!buckets.includes(effTo)) buckets.push(effTo)
    const inc = buckets.map(day => sales.filter(s => s.date === day).reduce((a, b) => a + Number(b.total || 0), 0))
    const exp = buckets.map(day =>
      purchases.filter(p => p.date === day).reduce((a, b) => a + Number(b.total || 0), 0)
      + expenses.filter(e => e.date === day).reduce((a, b) => a + Number(b.amount || 0), 0))
    return {
      labels: buckets.map(day => new Date(day + 'T12:00:00').toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })),
      inc, exp, profit: buckets.map((_, i) => inc[i] - exp[i]),
    }
  }, [sales, purchases, expenses, chartFrom, effTo])

  // Buying activity - ingredient purchases per month (last 6 months)
  const buyMonthly = useMemo(() => {
    const buckets = []
    for (let i = 5; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i); buckets.push(d.toISOString().slice(0, 7)) }
    return {
      labels: buckets.map(monthLabel),
      data: buckets.map(m => (db.purchases || []).filter(p => monthKey(p.date) === m).reduce((a, b) => a + Number(b.total || 0), 0)),
    }
  }, [db.purchases])

  const lowStock = (db.ingredients || []).filter(i => Number(i.qty) <= Number(i.reorderLevel || 0))

  useEffect(() => {
    if (!canvasRef.current) return
    if (chartRef.current) chartRef.current.destroy()
    const dark = theme === 'dark'
    const grid = dark ? 'rgba(255,255,255,.20)' : 'rgba(0,0,0,.16)'
    const tick = dark ? 'rgba(233,241,251,.92)' : 'rgba(20,38,61,.90)'
    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: daily.labels,
        datasets: [
          { label: 'Income', data: daily.inc, borderColor: '#2a7a3a', backgroundColor: 'rgba(42,122,58,.10)', fill: true, tension: .35, borderWidth: 2, pointRadius: 0 },
          { label: 'Expenses', data: daily.exp, borderColor: '#c0392b', backgroundColor: 'rgba(192,57,43,.08)', fill: true, tension: .35, borderWidth: 2, pointRadius: 0 },
          { label: 'Profit', data: daily.profit, borderColor: '#1f6fb2', backgroundColor: 'rgba(31,111,178,.06)', fill: false, tension: .35, borderWidth: 2, borderDash: [5, 4], pointRadius: 0 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { color: tick, usePointStyle: true, pointStyle: 'line' } } },
        scales: { x: { grid: { color: grid }, ticks: { color: tick, maxTicksLimit: 10 } }, y: { grid: { color: grid }, ticks: { color: tick } } },
      },
    })
    return () => chartRef.current?.destroy()
  }, [daily, theme])

  // Buying activity mini chart
  useEffect(() => {
    if (!buyRef.current) return
    if (buyChartRef.current) buyChartRef.current.destroy()
    const dark = theme === 'dark'
    const grid = dark ? 'rgba(255,255,255,.20)' : 'rgba(0,0,0,.16)'
    const tick = dark ? 'rgba(233,241,251,.92)' : 'rgba(20,38,61,.90)'
    buyChartRef.current = new Chart(buyRef.current, {
      type: 'line',
      data: {
        labels: buyMonthly.labels,
        datasets: [{ label: 'Spent on ingredients', data: buyMonthly.data, borderColor: '#1f6fb2', backgroundColor: 'rgba(31,111,178,.12)', fill: true, tension: .35, borderWidth: 2, pointRadius: 2 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { grid: { color: grid }, ticks: { color: tick } }, y: { grid: { color: grid }, ticks: { color: tick } } },
      },
    })
    return () => buyChartRef.current?.destroy()
  }, [buyMonthly, theme])

  const exportPDF = async () => {
    const jsPDF = window.jspdf?.jsPDF
    if (!jsPDF) { alert('PDF library not loaded.'); return }
    setExporting(true)
    const doc = new jsPDF()
    const pageW = doc.internal.pageSize.getWidth()
    const logo = await toDataURL('/logo.jpg')
    let y = 20
    if (logo) {
      try { doc.addImage(logo, 'JPEG', 14, 12, 16, 16) } catch {}
      doc.setFontSize(18); doc.setTextColor(31, 111, 178); doc.text(db.settings?.bakeryName || 'Bakery', 34, 20)
      doc.setFontSize(10); doc.setTextColor(120, 100, 80); doc.text('Income & Expenses', 34, 27)
      y = 40
    } else {
      doc.setFontSize(18); doc.setTextColor(31, 111, 178); doc.text(db.settings?.bakeryName || 'Bakery', 14, y); y += 10
    }
    doc.setDrawColor(219, 228, 240); doc.line(14, y, pageW - 14, y); y += 8
    doc.setFontSize(10); doc.setTextColor(60, 45, 30)
    doc.text(`Period: ${allTime ? 'All time' : effFrom + '  to  ' + effTo}`, 14, y); y += 6
    doc.text(`Currency: ${currency}`, 14, y); y += 10

    doc.setFontSize(13)
    doc.setTextColor(42, 122, 58); doc.text(`Total Income:    ${fmtMoney(income, currency)}`, 14, y); y += 8
    doc.setTextColor(192, 57, 43); doc.text(`Total Expenses:  ${fmtMoney(expense, currency)}`, 14, y); y += 8
    doc.setTextColor(profit >= 0 ? 42 : 192, profit >= 0 ? 122 : 57, profit >= 0 ? 58 : 43)
    doc.text(`Net Profit:      ${fmtMoney(profit, currency)}`, 14, y); y += 12

    doc.setFontSize(11); doc.setTextColor(42, 122, 58); doc.text('Income activities', 14, y); y += 2
    doc.autoTable({
      startY: y + 4,
      head: [['Date', 'Items', 'Note', 'Amount']],
      body: incomeActivities.map(s => [s.date, (s.items || []).map(i => `${i.name} ×${i.qty}`).join(', '), s.note || '', fmtMoney(s.total, currency)]),
      styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [42, 122, 58], textColor: 255 },
    })
    y = doc.lastAutoTable.finalY + 10

    doc.setFontSize(11); doc.setTextColor(192, 57, 43); doc.text('Expense activities', 14, y); y += 2
    doc.autoTable({
      startY: y + 4,
      head: [['Date', 'Category', 'Description', 'Amount']],
      body: expenseActivities.map(e => [e.date, e.category, e.desc, fmtMoney(e.amount, currency)]),
      styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [192, 57, 43], textColor: 255 },
    })
    doc.save(`bakery-summary-${effFrom}-to-${effTo}.pdf`)
    setExporting(false)
  }

  const downloadChart = async (chart, title) => {
    if (!chart) return
    const W = 1160, H = 520, scale = 2, pad = 24, headerH = 84

    // Fresh high-res chart: white background, black axis text
    const chartCanvas = document.createElement('canvas')
    chartCanvas.width = W
    chartCanvas.height = H
    const cfg = chart.config
    const exportChart = new Chart(chartCanvas.getContext('2d'), {
      type: cfg.type,
      data: cfg.data,
      options: {
        responsive: false,
        animation: false,
        devicePixelRatio: 2,
        plugins: { legend: { labels: { color: '#111111', usePointStyle: true, pointStyle: 'line' } } },
        scales: {
          x: { grid: { color: '#e6e6e6' }, ticks: { color: '#111111' } },
          y: { grid: { color: '#e6e6e6' }, ticks: { color: '#111111' } },
        },
      },
    })

    // Compose page
    const out = document.createElement('canvas')
    out.width = (W + pad * 2) * scale
    out.height = (H + headerH + pad) * scale
    const ctx = out.getContext('2d')
    ctx.scale(scale, scale)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W + pad * 2, H + headerH + pad)

    // Logo
    try {
      const img = new Image()
      img.src = '/logo.jpg'
      await new Promise(r => { img.onload = r; img.onerror = r })
      ctx.drawImage(img, pad, 18, 44, 44)
    } catch {}

    const textX = pad + 56
    ctx.fillStyle = '#111111'
    ctx.font = 'bold 18px Inter, sans-serif'
    ctx.fillText(db.settings?.bakeryName || 'Bakery', textX, 36)
    ctx.fillStyle = '#1f6fb2'
    ctx.font = '600 13px Inter, sans-serif'
    ctx.fillText(title, textX, 56)
    ctx.fillStyle = '#444444'
    ctx.font = '12px Inter, sans-serif'
    ctx.fillText('Downloaded: ' + new Date().toLocaleString('en-KE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }), textX, 74)

    ctx.drawImage(chartCanvas, pad, headerH, W, H)
    exportChart.destroy()

    const a = document.createElement('a')
    a.href = out.toDataURL('image/png')
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
    a.click()
  }

  return (
    <div>
      <div className="page-hdr">
        <div>
          <div className="page-title">Finance</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/sell')}><Icon name="plus" size={15} /> Add Income</button>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/expenses')}><Icon name="plus" size={15} /> Add Expense</button>
          <button className="btn btn-outline btn-sm" onClick={() => { setCsvFrom(from); setCsvTo(to); setCsvOpen(true); }}><Icon name="download" size={15} /> CSV</button>
          <button className="btn btn-primary btn-sm" onClick={exportPDF} disabled={exporting}><Icon name="download" size={15} /> {exporting ? 'Preparing…' : 'Export PDF'}</button>
        </div>
      </div>

      {/* Period filter - flat bar */}
      <div className="filter-bar">
        <div className="fg"><label>From</label><input type="date" value={from} max={today()} onChange={e => setFrom(e.target.value)} /></div>
        <div className="fg"><label>To</label><input type="date" value={to} max={today()} onChange={e => setTo(e.target.value)} /></div>
        <button className="btn btn-outline btn-sm" onClick={() => { setFrom(''); setTo(''); }}>Clear</button>
        <span className="badge bg-blue" style={{ marginBottom: '.55rem' }}>{allTime ? 'All time' : `${from} → ${to}`}</span>
      </div>

      {/* The big picture */}
      <div className="metrics" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div><div className="metric-label">Total Income</div><div className="metric-val" style={{ color: 'var(--green)' }}>{fmtMoney(income, currency)}</div><div className="metric-sub">{sales.length} sale(s)</div></div>
        <div><div className="metric-label">Total Expenses</div><div className="metric-val" style={{ color: 'var(--red)' }}>{fmtMoney(expense, currency)}</div><div className="metric-sub">{expenseActivities.length} activity(ies)</div></div>
        <div><div className="metric-label">Net Profit</div><div className="metric-val" style={{ color: profit >= 0 ? 'var(--green)' : 'var(--red)' }}>{fmtMoney(profit, currency)}</div><div className="metric-sub">{profit >= 0 ? 'Profitable' : 'Loss'}</div></div>
      </div>

      {/* Chart */}
      <div className="section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Income, Expenses & Profit - daily</span>
        <button className="btn btn-outline btn-xs" title="Download chart" onClick={() => downloadChart(chartRef.current, 'Income, Expenses & Profit')}><Icon name="download" size={14} /></button>
      </div>
      <div className="card"><div className="chart-box"><canvas ref={canvasRef} /></div></div>

      {/* Buying activity (minor) */}
      <div className="section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Buying activity - ingredient purchases (last 6 months)</span>
        <button className="btn btn-outline btn-xs" title="Download chart" onClick={() => downloadChart(buyChartRef.current, 'Buying Activity')}><Icon name="download" size={14} /></button>
      </div>
      <div className="card"><div className="chart-box" style={{ height: 180 }}><canvas ref={buyRef} /></div></div>

      {/* Income activities */}
      <div className="section-head">Income activities - what brought money in</div>
      <div className="card">
        {incomeActivities.length === 0
          ? <div className="tbl-empty">No income in this period.</div>
          : <div className="tbl-wrap"><table>
            <thead><tr><th>Date</th><th>Items</th><th>Note</th><th>Amount</th></tr></thead>
            <tbody><ShowMore rows={incomeActivities} cols={4} render={(s) => (
              <tr key={s.id}>
                <td>{s.date}</td>
                <td className="text-sm">{(s.items || []).map(i => `${i.name} ×${i.qty}`).join(', ') || '-'}</td>
                <td className="text-sm text-muted">{s.note || '-'}</td>
                <td style={{ fontWeight: 700, color: 'var(--green)' }}>+{fmtMoney(s.total, currency)}</td>
              </tr>
            )} /></tbody>
          </table></div>}
      </div>

      {/* Expense activities */}
      <div className="section-head">Expense activities - what took money out</div>
      <div className="card">
        {expenseActivities.length === 0
          ? <div className="tbl-empty">No expenses in this period.</div>
          : <div className="tbl-wrap"><table>
            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead>
            <tbody><ShowMore rows={expenseActivities} cols={4} render={(e) => (
              <tr key={e.id}>
                <td>{e.date}</td>
                <td><span className="badge bg-red">{e.category}</span></td>
                <td className="text-sm text-muted">{e.desc}</td>
                <td style={{ fontWeight: 700, color: 'var(--red)' }}>-{fmtMoney(e.amount, currency)}</td>
              </tr>
            )} /></tbody>
          </table></div>}
      </div>

      {/* Shopping list */}
      <div className="section-head">Shopping list - buy soon ({lowStock.length})</div>
      <div className="card">
        {lowStock.length === 0
          ? <div className="tbl-empty">Stock is healthy - nothing to buy.</div>
          : <div className="tbl-wrap"><table>
            <thead><tr><th>Ingredient</th><th>In stock</th><th>Reorder at</th><th>Suggested buy</th></tr></thead>
            <tbody><ShowMore rows={lowStock} cols={4} render={(i) => (
              <tr key={i.id}>
                <td><strong>{i.name}</strong></td>
                <td><span className="badge bg-red">{i.qty} {i.unit}</span></td>
                <td className="text-sm text-muted">{i.reorderLevel} {i.unit}</td>
                <td><span className="badge bg-amber">{suggestedRestock(i)} {i.unit}</span></td>
              </tr>
            )} /></tbody>
          </table></div>}
      </div>

      {csvOpen && (
        <Modal title="Download CSV" onClose={() => setCsvOpen(false)}>
          <div className="form-grid">
            <Field label="From"><input type="date" value={csvFrom} max={today()} onChange={e => setCsvFrom(e.target.value)} /></Field>
            <Field label="To"><input type="date" value={csvTo} max={today()} onChange={e => setCsvTo(e.target.value)} /></Field>
          </div>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={() => { exportCSV(db, csvFrom, csvTo); setCsvOpen(false); }}>Download CSV</button>
          </div>
        </Modal>
      )}
    </div>
  )
}