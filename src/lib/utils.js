export { today } from './storage'

export const fmtDate = (d) => {
  if (!d) return '-'
  try {
    return new Date(d + 'T12:00:00').toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch { return d }
}

export const fmtMoney = (n, currency = 'KES') =>
  `${currency} ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

export const monthKey = (d) => (d || '').slice(0, 7)

export const monthLabel = (key) => {
  try {
    return new Date(key + '-15').toLocaleDateString('en-KE', { month: 'short', year: '2-digit' })
  } catch { return key }
}

export const daysBetween = (a, b) =>
  Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / (1000 * 60 * 60 * 24))

// Map ingredientId -> ingredient, for fast lookups
export function ingMap(db) {
  const m = {}
  for (const i of db.ingredients || []) m[i.id] = i
  return m
}

// Cost to make ONE unit of a product, from its recipe + current ingredient costs
export function recipeUnitCost(product, imap) {
  if (!product || !product.recipe) return 0
  return product.recipe.reduce((sum, line) => {
    const ing = imap[line.ingredientId]
    return sum + Number(line.qty || 0) * Number(ing?.costPerUnit || 0)
  }, 0)
}

// Cost of goods sold for one sale (ingredient cost of what was sold)
export function saleCOGS(sale, products, imap) {
  const pmap = {}
  for (const p of products || []) pmap[p.id] = p
  return (sale.items || []).reduce((sum, it) => {
    const p = pmap[it.productId]
    return sum + recipeUnitCost(p, imap) * Number(it.qty || 0)
  }, 0)
}

// How much of an ingredient was consumed by bakes in the last N days
export function ingredientUsage(ingredientId, bakes, products, days = 7) {
  const pmap = {}
  for (const p of products || []) pmap[p.id] = p
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)
  const cutoffStr = cutoff.toISOString().slice(0, 10)
  let used = 0
  for (const b of bakes || []) {
    if (b.date < cutoffStr) continue
    const p = pmap[b.productId]
    if (!p || !p.recipe) continue
    for (const line of p.recipe) {
      if (line.ingredientId === ingredientId) used += Number(line.qty || 0) * Number(b.qty || 0)
    }
  }
  return used
}

// Suggested amount to buy to bring an ingredient back to 2× its reorder level
export function suggestedRestock(ing) {
  const target = Number(ing.reorderLevel || 0) * 2
  return Math.max(target - Number(ing.qty || 0), Number(ing.reorderLevel || 0))
}

// Full capacity of an ingredient (the most it has ever held). Used for depletion %.
export function capacityOf(ing) {
  return Number(ing.capacity) || Math.max(Number(ing.qty) || 0, Number(ing.reorderLevel || 0) * 2)
}

// Fraction used up (0 = full, 1 = empty)
export function depletionPct(ing) {
  const cap = capacityOf(ing)
  if (!cap) return 0
  return Math.min(1, Math.max(0, 1 - Number(ing.qty || 0) / cap))
}

// True when 75% or more has been used up
export function isEnding(ing) {
  return depletionPct(ing) >= 0.75
}

// Cash ledger: sales in; ingredient purchases + operating expenses out.
export function buildLedger(db) {
  const rows = []
  for (const s of db.sales || []) {
    rows.push({
      id: 'S' + s.id, date: s.date, type: 'income', category: 'Sales',
      desc: s.note || (s.items || []).map(i => `${i.qty}× sold`).join(', ') || 'Bakery sale',
      amount: Number(s.total || 0),
    })
  }
  for (const p of db.purchases || []) {
    rows.push({
      id: 'P' + p.id, date: p.date, type: 'expense', category: 'Ingredients',
      desc: `Bought ${p.qty} (ingredient)`, amount: Number(p.total || 0),
    })
  }
  for (const e of db.expenses || []) {
    rows.push({
      id: 'E' + e.id, date: e.date, type: 'expense', category: e.category || 'Other',
      desc: e.desc || '-', amount: Number(e.amount || 0),
    })
  }
  return rows.sort((a, b) => b.date.localeCompare(a.date))
}

export function sumBy(rows, type) {
  return rows.filter(r => r.type === type).reduce((a, b) => a + Number(b.amount || 0), 0)
}