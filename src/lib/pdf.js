// PDF exports (shared). Uses jsPDF loaded in index.html.
import { fmtMoney, today, ingMap, ingredientUsage, suggestedRestock, buildLedger } from './utils'

async function toDataURL(url) {
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    return await new Promise(resolve => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(blob) })
  } catch { return null }
}

function header(doc, bakery, subtitle, x = 14) {
  const pageW = doc.internal.pageSize.getWidth()
  doc.setFontSize(18); doc.setTextColor(31, 111, 178)
  doc.text(bakery || 'Bakery', x, 20)
  doc.setFontSize(10); doc.setTextColor(120, 100, 80)
  doc.text(subtitle, x, 27)
  doc.setDrawColor(219, 228, 240); doc.line(14, 32, pageW - 14, 32)
  return 40
}

async function newDoc(bakery, subtitle) {
  const jsPDF = window.jspdf?.jsPDF
  if (!jsPDF) return null
  const doc = new jsPDF()
  const logo = await toDataURL('/logo.jpg')
  let y
  if (logo) {
    try { doc.addImage(logo, 'JPEG', 14, 12, 16, 16) } catch {}
    y = header(doc, bakery, subtitle, 34)
  } else {
    y = header(doc, bakery, subtitle, 14)
  }
  return { doc, y }
}

const range = (from, to) => `Period: ${from} to ${to}`

export async function exportFinancePDF(db, from, to) {
  const currency = db.settings?.currency || 'KES'
  const out = await newDoc(db.settings?.bakeryName, 'Finance Report')
  if (!out) return false
  const { doc } = out
  let y = out.y
  doc.setFontSize(10); doc.setTextColor(60, 45, 30); doc.text(range(from, to), 14, y); y += 8

  const sales = (db.sales || []).filter(s => s.date >= from && s.date <= to)
  const purchases = (db.purchases || []).filter(p => p.date >= from && p.date <= to)
  const expenses = (db.expenses || []).filter(e => e.date >= from && e.date <= to)
  const income = sales.reduce((a, b) => a + Number(b.total || 0), 0)
  const expense = purchases.reduce((a, b) => a + Number(b.total || 0), 0) + expenses.reduce((a, b) => a + Number(b.amount || 0), 0)
  const profit = income - expense

  doc.setFontSize(13)
  doc.setTextColor(42, 122, 58); doc.text(`Total Income:    ${fmtMoney(income, currency)}`, 14, y); y += 8
  doc.setTextColor(192, 57, 43); doc.text(`Total Expenses:  ${fmtMoney(expense, currency)}`, 14, y); y += 8
  doc.setTextColor(profit >= 0 ? 42 : 192, profit >= 0 ? 122 : 57, profit >= 0 ? 58 : 43)
  doc.text(`Net Profit:      ${fmtMoney(profit, currency)}`, 14, y); y += 12

  doc.setFontSize(11); doc.setTextColor(42, 122, 58); doc.text('Income activities', 14, y); y += 2
  doc.autoTable({ startY: y + 4, head: [['Date', 'Items', 'Amount']],
    body: sales.map(s => [s.date, (s.items || []).map(i => `${i.name} ×${i.qty}`).join(', '), fmtMoney(s.total, currency)]),
    styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [42, 122, 58], textColor: 255 } })
  y = doc.lastAutoTable.finalY + 10

  doc.setFontSize(11); doc.setTextColor(192, 57, 43); doc.text('Expense activities', 14, y); y += 2
  doc.autoTable({ startY: y + 4, head: [['Date', 'Category', 'Description', 'Amount']],
    body: [
      ...purchases.map(p => [p.date, 'Ingredients', `Bought (${p.qty})`, fmtMoney(p.total, currency)]),
      ...expenses.map(e => [e.date, e.category, e.desc || '-', fmtMoney(e.amount, currency)]),
    ].sort((a, b) => b[0].localeCompare(a[0])),
    styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [192, 57, 43], textColor: 255 } })

  doc.save(`finance-${from}-to-${to}.pdf`)
  return true
}

export async function exportStockUsedPDF(db, from, to) {
  const out = await newDoc(db.settings?.bakeryName, 'Stock Used Report')
  if (!out) return false
  const { doc } = out
  let y = out.y
  doc.setFontSize(10); doc.setTextColor(60, 45, 30); doc.text(range(from, to), 14, y); y += 8

  const rows = (db.ingredients || []).map(i => ({
    name: i.name, unit: i.unit,
    used: ingredientUsage(i.id, db.bakes, db.products, 36500),
    inStock: i.qty, reorder: i.reorderLevel, buy: suggestedRestock(i),
  })).filter(r => r.used > 0 || r.inStock <= r.reorder)

  doc.autoTable({ startY: y + 4,
    head: [['Ingredient', 'Used (period)', 'In stock', 'Reorder at', 'Suggested buy']],
    body: rows.map(r => [r.name, `${r.used.toFixed(2).replace(/\.00$/, '')} ${r.unit}`, `${r.inStock} ${r.unit}`, `${r.reorder} ${r.unit}`, `${r.buy} ${r.unit}`]),
    styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [47, 111, 159], textColor: 255 } })
  doc.save(`stock-used-${from}-to-${to}.pdf`)
  return true
}

export async function exportSalesPDF(db, from, to) {
  const currency = db.settings?.currency || 'KES'
  const out = await newDoc(db.settings?.bakeryName, 'Sales Report')
  if (!out) return false
  const { doc } = out
  let y = out.y
  doc.setFontSize(10); doc.setTextColor(60, 45, 30); doc.text(range(from, to), 14, y); y += 8

  const sales = (db.sales || []).filter(s => s.date >= from && s.date <= to).sort((a, b) => b.date.localeCompare(a.date))
  doc.setFontSize(12); doc.setTextColor(42, 122, 58)
  doc.text(`Number of sales: ${sales.length}`, 14, y); y += 8
  doc.text(`Total income:    ${fmtMoney(sales.reduce((a, b) => a + Number(b.total || 0), 0), currency)}`, 14, y); y += 12

  doc.autoTable({ startY: y,
    head: [['Date', 'Items', 'Note', 'Amount']],
    body: sales.map(s => [s.date, (s.items || []).map(i => `${i.name} ×${i.qty}`).join(', '), s.note || '', fmtMoney(s.total, currency)]),
    styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [42, 122, 58], textColor: 255 } })
  doc.save(`sales-${from}-to-${to}.pdf`)
  return true
}

export async function exportFullPDF(db, from, to) {
  const currency = db.settings?.currency || 'KES'
  const out = await newDoc(db.settings?.bakeryName, 'Full Report')
  if (!out) return false
  const { doc } = out
  let y = out.y
  doc.setFontSize(10); doc.setTextColor(60, 45, 30); doc.text(range(from, to), 14, y); y += 10

  const sales = (db.sales || []).filter(s => s.date >= from && s.date <= to)
  const purchases = (db.purchases || []).filter(p => p.date >= from && p.date <= to)
  const expenses = (db.expenses || []).filter(e => e.date >= from && e.date <= to)
  const income = sales.reduce((a, b) => a + Number(b.total || 0), 0)
  const expense = purchases.reduce((a, b) => a + Number(b.total || 0), 0) + expenses.reduce((a, b) => a + Number(b.amount || 0), 0)

  doc.setFontSize(13); doc.setTextColor(31, 111, 178); doc.text('1. Finance', 14, y); y += 8
  doc.setFontSize(11)
  doc.setTextColor(42, 122, 58); doc.text(`Total Income:    ${fmtMoney(income, currency)}`, 14, y); y += 7
  doc.setTextColor(192, 57, 43); doc.text(`Total Expenses:  ${fmtMoney(expense, currency)}`, 14, y); y += 7
  const pc = profitColor(income - expense); doc.setTextColor(pc[0], pc[1], pc[2])
  doc.text(`Net Profit:      ${fmtMoney(income - expense, currency)}`, 14, y); y += 12

  doc.setFontSize(13); doc.setTextColor(47, 111, 159); doc.text('2. Stock used', 14, y); y += 2
  doc.autoTable({ startY: y + 4, head: [['Ingredient', 'Used', 'In stock', 'Reorder']],
    body: (db.ingredients || []).map(i => [i.name, `${ingredientUsage(i.id, db.bakes, db.products, 36500).toFixed(2).replace(/\.00$/, '')} ${i.unit}`, `${i.qty} ${i.unit}`, `${i.reorderLevel} ${i.unit}`]),
    styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [47, 111, 159], textColor: 255 } })
  y = doc.lastAutoTable.finalY + 10

  doc.setFontSize(13); doc.setTextColor(42, 122, 58); doc.text(`3. Sales (${sales.length})`, 14, y); y += 2
  doc.autoTable({ startY: y + 4, head: [['Date', 'Items', 'Amount']],
    body: sales.map(s => [s.date, (s.items || []).map(i => `${i.name} ×${i.qty}`).join(', '), fmtMoney(s.total, currency)]),
    styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [42, 122, 58], textColor: 255 } })
  y = doc.lastAutoTable.finalY + 10

  doc.setFontSize(13); doc.setTextColor(192, 57, 43); doc.text('4. Expenses', 14, y); y += 2
  doc.autoTable({ startY: y + 4, head: [['Date', 'Category', 'Description', 'Amount']],
    body: [
      ...purchases.map(p => [p.date, 'Ingredients', `Bought (${p.qty})`, fmtMoney(p.total, currency)]),
      ...expenses.map(e => [e.date, e.category, e.desc || '-', fmtMoney(e.amount, currency)]),
    ].sort((a, b) => b[0].localeCompare(a[0])),
    styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [192, 57, 43], textColor: 255 } })

  doc.save(`full-report-${from}-to-${to}.pdf`)
  return true
}

function profitColor(net) { return net >= 0 ? [42, 122, 58] : [192, 57, 43] }

export function defaultRange() {
  const t = today()
  return { from: t.slice(0, 8) + '01', to: t }
}

// CSV of all money activity in a date range
export function exportCSV(db, from, to) {
  const rows = buildLedger(db).filter(r => r.date >= from && r.date <= to)
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const header = ['Date', 'Type', 'Category', 'Description', 'Amount']
  const lines = [header.join(',')]
  for (const r of rows) {
    lines.push([r.date, r.type, r.category, r.desc, Number(r.amount || 0)].map(esc).join(','))
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `finance-${from}-to-${to}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}