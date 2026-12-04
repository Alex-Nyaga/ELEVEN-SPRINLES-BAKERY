import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import Icon from '../components/Icon'
import { fmtMoney, fmtDate, sumBy, today } from '../lib/utils'

function presetRange(preset) {
  const now = new Date()
  const to = today()
  let from
  if (preset === 'month') from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
  else if (preset === 'quarter') { const d = new Date(); d.setMonth(d.getMonth() - 3); from = d.toISOString().slice(0, 10) }
  else if (preset === 'year') from = new Date(now.getFullYear(), 0, 1).toISOString().slice(0, 10)
  else from = '0000-01-01'
  return [from, to]
}

export default function Transactions() {
  const { ledger, db } = useApp()
  const currency = db.settings?.currency || 'KES'
  const [[from, to], setRange] = useState(presetRange('month'))
  const [typeFilter, setTypeFilter] = useState('all')

  const rows = useMemo(() => {
    return ledger.filter(r =>
      r.date >= from && r.date <= to && (typeFilter === 'all' || r.type === typeFilter)
    )
  }, [ledger, from, to, typeFilter])

  const inc = sumBy(rows, 'income')
  const exp = sumBy(rows, 'expense')

  return (
    <div>
      <div className="page-hdr">
        <div>
          <div className="page-title">Transactions</div>
          <div className="page-sub">Unified ledger - sales & expenses</div>
        </div>
      </div>

      <div className="card">
        <div className="card-hdr" style={{ marginBottom: '.6rem' }}>
          <div className="card-title"><span className="flex" style={{ gap: '.4rem' }}><Icon name="filter" size={16} /> Date Range</span></div>
          <span className="badge bg-blue">{fmtDate(from)} → {fmtDate(to)}</span>
        </div>
        <div className="flex" style={{ alignItems: 'flex-end' }}>
          <div className="fg" style={{ flex: 1, minWidth: 130 }}><label>From</label><input type="date" value={from} max={today()} onChange={e => setRange([e.target.value, to])} /></div>
          <div className="fg" style={{ flex: 1, minWidth: 130 }}><label>To</label><input type="date" value={to} max={today()} onChange={e => setRange([from, e.target.value])} /></div>
          <div className="flex" style={{ gap: '.4rem' }}>
            <button className="btn btn-outline btn-sm" onClick={() => setRange(presetRange('month'))}>This Month</button>
            <button className="btn btn-outline btn-sm" onClick={() => setRange(presetRange('quarter'))}>Last 3 Mo</button>
            <button className="btn btn-outline btn-sm" onClick={() => setRange(presetRange('year'))}>This Year</button>
            <button className="btn btn-outline btn-sm" onClick={() => setRange(presetRange('all'))}>All Time</button>
          </div>
        </div>
      </div>

      <div className="metrics">
        <div><div className="metric-label">Income</div><div className="metric-val" style={{ color: 'var(--green)' }}>{fmtMoney(inc, currency)}</div></div>
        <div><div className="metric-label">Expenses</div><div className="metric-val" style={{ color: 'var(--red)' }}>{fmtMoney(exp, currency)}</div></div>
        <div><div className="metric-label">Net</div><div className="metric-val" style={{ color: inc - exp >= 0 ? 'var(--green)' : 'var(--red)' }}>{fmtMoney(inc - exp, currency)}</div></div>
        <div><div className="metric-label">Records</div><div className="metric-val">{rows.length}</div></div>
      </div>

      <div className="tabs">
        {['all', 'income', 'expense'].map(t => (
          <div key={t} className={'tab' + (typeFilter === t ? ' active' : '')} onClick={() => setTypeFilter(t)}>
            {t === 'all' ? 'All' : t === 'income' ? 'Income' : 'Expenses'}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-hdr"><div className="card-title">Ledger</div><div className="card-sub">{rows.length} record(s)</div></div>
        {rows.length === 0
          ? <div className="tbl-empty">No transactions in this period.</div>
          : <div className="tbl-wrap"><table>
            <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead>
            <tbody>{rows.map(r => (
              <tr key={r.id}>
                <td>{fmtDate(r.date)}</td>
                <td><span className={'badge ' + (r.type === 'income' ? 'bg-green' : 'bg-red')}>{r.type}</span></td>
                <td className="text-sm">{r.category}</td>
                <td className="text-sm">{r.desc}</td>
                <td style={{ fontWeight: 700, color: r.type === 'income' ? 'var(--green)' : 'var(--red)' }}>{r.type === 'income' ? '+' : '-'}{fmtMoney(r.amount, currency)}</td>
              </tr>
            ))}</tbody>
          </table></div>}
      </div>
    </div>
  )
}