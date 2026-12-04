// Generates ~2 years of realistic bakery demo data (deterministic).
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateSeed() {
  const rnd = mulberry32(20261204)
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)]
  const int = (min, max) => Math.floor(rnd() * (max - min + 1)) + min
  let seq = 0
  const id = (p) => `${p}${++seq}`

  const ingredients = [
    { id: 'i1', name: 'Bread flour', unit: 'kg', costPerUnit: 60, capacity: 50, reorderLevel: 10, qty: 12 },
    { id: 'i2', name: 'Sugar', unit: 'kg', costPerUnit: 55, capacity: 40, reorderLevel: 8, qty: 6 },
    { id: 'i3', name: 'Eggs', unit: 'pcs', costPerUnit: 4, capacity: 200, reorderLevel: 40, qty: 30 },
    { id: 'i4', name: 'Butter', unit: 'kg', costPerUnit: 120, capacity: 20, reorderLevel: 4, qty: 3 },
    { id: 'i5', name: 'Milk', unit: 'L', costPerUnit: 40, capacity: 30, reorderLevel: 6, qty: 5 },
    { id: 'i6', name: 'Vanilla essence', unit: 'ml', costPerUnit: 10, capacity: 20, reorderLevel: 5, qty: 4 },
    { id: 'i7', name: 'Baking powder', unit: 'g', costPerUnit: 0.5, capacity: 500, reorderLevel: 100, qty: 80 },
    { id: 'i8', name: 'Yeast', unit: 'g', costPerUnit: 0.3, capacity: 500, reorderLevel: 100, qty: 90 },
    { id: 'i9', name: 'Cocoa powder', unit: 'kg', costPerUnit: 200, capacity: 10, reorderLevel: 2, qty: 1.5 },
    { id: 'i10', name: 'Chocolate', unit: 'kg', costPerUnit: 250, capacity: 15, reorderLevel: 3, qty: 2 },
    { id: 'i11', name: 'Cooking oil', unit: 'L', costPerUnit: 30, capacity: 20, reorderLevel: 4, qty: 3.5 },
    { id: 'i12', name: 'Fresh cream', unit: 'L', costPerUnit: 80, capacity: 15, reorderLevel: 3, qty: 2 },
    { id: 'i13', name: 'Cheese', unit: 'kg', costPerUnit: 300, capacity: 10, reorderLevel: 2, qty: 1 },
    { id: 'i14', name: 'Sprinkles', unit: 'kg', costPerUnit: 150, capacity: 5, reorderLevel: 1, qty: 0.4 },
    { id: 'i15', name: 'Food coloring', unit: 'ml', costPerUnit: 5, capacity: 100, reorderLevel: 20, qty: 15 },
    { id: 'i16', name: 'Coffee', unit: 'kg', costPerUnit: 400, capacity: 5, reorderLevel: 1, qty: 0.8 },
  ].map(i => ({ ...i }))

  const products = [
    { id: 'p1', name: 'Vanilla Cake', category: 'Cake', price: 150, active: true, recipe: [{ ingredientId: 'i1', qty: 0.2 }, { ingredientId: 'i2', qty: 0.15 }, { ingredientId: 'i3', qty: 2 }, { ingredientId: 'i4', qty: 0.1 }, { ingredientId: 'i5', qty: 0.1 }, { ingredientId: 'i6', qty: 2 }] },
    { id: 'p2', name: 'Chocolate Cake', category: 'Cake', price: 180, active: true, recipe: [{ ingredientId: 'i1', qty: 0.2 }, { ingredientId: 'i2', qty: 0.2 }, { ingredientId: 'i3', qty: 2 }, { ingredientId: 'i9', qty: 0.05 }, { ingredientId: 'i10', qty: 0.1 }, { ingredientId: 'i4', qty: 0.1 }] },
    { id: 'p3', name: 'Butter Croissant', category: 'Pastry', price: 90, active: true, recipe: [{ ingredientId: 'i1', qty: 0.15 }, { ingredientId: 'i4', qty: 0.08 }, { ingredientId: 'i8', qty: 2 }, { ingredientId: 'i2', qty: 0.05 }, { ingredientId: 'i5', qty: 0.05 }] },
    { id: 'p4', name: 'Sourdough Loaf', category: 'Bread', price: 120, active: true, recipe: [{ ingredientId: 'i1', qty: 0.5 }, { ingredientId: 'i8', qty: 1 }] },
    { id: 'p5', name: 'Red Velvet Cake', category: 'Cake', price: 200, active: true, recipe: [{ ingredientId: 'i1', qty: 0.2 }, { ingredientId: 'i2', qty: 0.2 }, { ingredientId: 'i3', qty: 2 }, { ingredientId: 'i9', qty: 0.03 }, { ingredientId: 'i4', qty: 0.1 }, { ingredientId: 'i15', qty: 2 }] },
    { id: 'p6', name: 'Cheesecake', category: 'Cake', price: 220, active: true, recipe: [{ ingredientId: 'i13', qty: 0.2 }, { ingredientId: 'i12', qty: 0.1 }, { ingredientId: 'i2', qty: 0.1 }, { ingredientId: 'i3', qty: 2 }, { ingredientId: 'i4', qty: 0.05 }] },
    { id: 'p7', name: 'Chocolate Chip Cookie', category: 'Cookie', price: 60, active: true, recipe: [{ ingredientId: 'i1', qty: 0.1 }, { ingredientId: 'i4', qty: 0.05 }, { ingredientId: 'i2', qty: 0.08 }, { ingredientId: 'i3', qty: 1 }, { ingredientId: 'i10', qty: 0.05 }] },
    { id: 'p8', name: 'Blueberry Muffin', category: 'Muffin', price: 70, active: true, recipe: [{ ingredientId: 'i1', qty: 0.12 }, { ingredientId: 'i2', qty: 0.1 }, { ingredientId: 'i3', qty: 1 }, { ingredientId: 'i4', qty: 0.05 }, { ingredientId: 'i5', qty: 0.05 }] },
    { id: 'p9', name: 'Cinnamon Roll', category: 'Pastry', price: 85, active: true, recipe: [{ ingredientId: 'i1', qty: 0.15 }, { ingredientId: 'i2', qty: 0.1 }, { ingredientId: 'i4', qty: 0.06 }, { ingredientId: 'i8', qty: 2 }, { ingredientId: 'i5', qty: 0.05 }] },
    { id: 'p10', name: 'Vanilla Cupcake', category: 'Cupcake', price: 65, active: true, recipe: [{ ingredientId: 'i1', qty: 0.1 }, { ingredientId: 'i2', qty: 0.08 }, { ingredientId: 'i3', qty: 1 }, { ingredientId: 'i4', qty: 0.05 }, { ingredientId: 'i6', qty: 1 }] },
    { id: 'p11', name: 'Banana Bread', category: 'Bread', price: 110, active: true, recipe: [{ ingredientId: 'i1', qty: 0.2 }, { ingredientId: 'i2', qty: 0.12 }, { ingredientId: 'i3', qty: 1 }, { ingredientId: 'i4', qty: 0.06 }] },
    { id: 'p12', name: 'Iced Coffee', category: 'Drink', price: 50, active: true, recipe: [{ ingredientId: 'i16', qty: 0.01 }, { ingredientId: 'i5', qty: 0.1 }, { ingredientId: 'i2', qty: 0.02 }] },
  ]

  const bakes = []
  const sales = []
  const purchases = []
  const expenses = []

  const start = new Date('2024-12-05T12:00:00')
  const end = new Date('2026-12-04T12:00:00')
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const date = d.toISOString().slice(0, 10)
    const dow = d.getDay()
    const busy = dow === 0 || dow === 6 // weekends busier

    // Bakes: most days 1, weekends 2
    const bakeCount = busy ? 2 : (rnd() < 0.85 ? 1 : 0)
    for (let b = 0; b < bakeCount; b++) {
      bakes.push({ id: id('bk'), date, productId: pick(products).id, qty: int(1, 3), note: '', ts: `${date}T0${int(5, 8)}:00:00.000Z` })
    }

    // Sales: 1-2 per day, more on weekends
    const saleCount = busy ? int(2, 3) : int(1, 2)
    for (let s = 0; s < saleCount; s++) {
      const nItems = int(1, 2)
      const chosen = new Set()
      const items = []
      for (let k = 0; k < nItems; k++) {
        let p = pick(products)
        let guard = 0
        while (chosen.has(p.id) && guard++ < 5) p = pick(products)
        chosen.add(p.id)
        const q = int(1, 3)
        items.push({ productId: p.id, name: p.name, qty: q, price: p.price })
      }
      const total = items.reduce((a, i) => a + i.qty * i.price, 0)
      sales.push({ id: id('sl'), date, items, total, note: '', ts: `${date}T${String(int(6, 20)).padStart(2, '0')}:${String(int(0, 59)).padStart(2, '0')}:00.000Z` })
    }
  }

  // Purchases: weekly restock
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 7)) {
    const date = d.toISOString().slice(0, 10)
    for (let k = 0; k < 3; k++) {
      const ing = pick(ingredients)
      const q = Math.max(ing.reorderLevel * 2, 1)
      purchases.push({ id: id('py'), date, ingredientId: ing.id, qty: q, unitCost: ing.costPerUnit, total: q * ing.costPerUnit, ts: `${date}T09:00:00.000Z` })
    }
  }

  // Monthly operating costs
  const cursor = new Date(start)
  while (cursor <= end) {
    const date = cursor.toISOString().slice(0, 10)
    expenses.push(
      { id: id('ex'), date, category: 'Rent', amount: 4500, desc: 'Shop rent', paymentMethod: 'Bank transfer' },
      { id: id('ex'), date, category: 'Salaries & wages', amount: 3000, desc: 'Staff wages', paymentMethod: 'M-Pesa' },
      { id: id('ex'), date, category: 'Electricity', amount: int(900, 1600), desc: 'Power bill', paymentMethod: 'M-Pesa' },
      { id: id('ex'), date, category: 'Water', amount: int(200, 400), desc: 'Water bill', paymentMethod: 'M-Pesa' },
      { id: id('ex'), date, category: 'Gas', amount: int(400, 800), desc: 'Gas refill', paymentMethod: 'Cash' },
      { id: id('ex'), date, category: 'Marketing & advertising', amount: int(200, 600), desc: 'Flyers & social', paymentMethod: 'M-Pesa' },
    )
    cursor.setMonth(cursor.getMonth() + 1)
  }

  return {
    ingredients, products, bakes, sales, purchases, expenses,
    recipes: [],
    settings: {
      bakeryName: 'Eleven Sprinkles Bakery',
      ownerName: 'Avelyne',
      currency: 'KES',
      phone: '+254 700 000 000',
      address: 'Nairobi, Kenya',
      lowStockAlerts: true,
    },
  }
}