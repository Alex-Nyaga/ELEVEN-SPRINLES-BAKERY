// Navigation config shared by sidebar + bottom nav. Icons are keys into Icon.jsx
export const NAV = [
  { section: 'Overview', items: [
    { id: 'dashboard', label: 'Home', icon: 'home', color: 'var(--brand)' },
  ]},
  { section: 'Production', items: [
    { id: 'bake', label: 'Bake', icon: 'cupcake', color: 'var(--product-m)' },
    { id: 'sell', label: 'Sell', icon: 'receipt', color: 'var(--sales-m)' },
  ]},
  { section: 'Bakery', items: [
    { id: 'products', label: 'Products & Recipes', icon: 'book', color: 'var(--product-m)' },
    { id: 'ingredients', label: 'Ingredients', icon: 'box', color: 'var(--stock-m)' },
  ]},
  { section: 'Money', items: [
    { id: 'expenses', label: 'Operating Cost', icon: 'expense', color: 'var(--expense-m)' },
    { id: 'reports', label: 'Finance', icon: 'chart', color: 'var(--brand)' },
  ]},
  { section: 'System', items: [
    { id: 'settings', label: 'Settings', icon: 'settings', color: 'var(--muted)' },
  ]},
  { section: 'More', items: [
    { id: 'recipes', label: 'Recipe Book', icon: 'book', color: 'var(--product-m)' },
  ]},
]

// Bottom nav shows a curated subset (scrollable)
export const BOTTOM_NAV = [
  { id: 'dashboard', label: 'Home', icon: 'home', color: 'var(--brand)' },
  { id: 'bake', label: 'Bake', icon: 'cupcake', color: 'var(--product-m)' },
  { id: 'sell', label: 'Sell', icon: 'receipt', color: 'var(--sales-m)' },
  { id: 'products', label: 'Recipes', icon: 'book', color: 'var(--product-m)' },
  { id: 'ingredients', label: 'Stock', icon: 'box', color: 'var(--stock-m)' },
  { id: 'expenses', label: 'Costs', icon: 'expense', color: 'var(--expense-m)' },
  { id: 'reports', label: 'Finance', icon: 'chart', color: 'var(--brand)' },
  { id: 'settings', label: 'Settings', icon: 'settings', color: 'var(--muted)' },
]