// ─── Local storage (Supabase-ready: swap these for API calls later) ──────────
import { generateSeed } from './seed'

const DB_KEY = 'esb_db_v3'
const USER_KEY = 'esb_user'
const THEME_KEY = 'esb_theme'

export const emptyDB = () => ({
  // Raw materials you buy. qty = what's currently in the pantry.
  ingredients: [], // {id,name,unit,qty,reorderLevel,costPerUnit}
  // Finished goods + recipe (how much of each ingredient ONE unit uses).
  products: [],    // {id,name,category,price,recipe:[{ingredientId,qty}],active}
  // Saved recipe book — named cake recipes with photos (for reference).
  recipes: [],     // {id,name,photo,ingredients:[{name,qty,unit}],notes,createdAt}
  // Production log - baking N units consumes recipe ingredients from stock.
  bakes: [],       // {id,date,productId,qty,note}
  // Sales - money in. Profit uses the ingredient cost of what was sold.
  sales: [],       // {id,date,items:[{productId,qty,price}],note}
  // Buying ingredients - adds to stock, logs cash spent (a purchase).
  purchases: [],   // {id,date,ingredientId,qty,unitCost,total}
  // Operating costs (rent, salaries, fuel, packaging...) - not ingredient buys.
  expenses: [],    // {id,date,category,amount,desc,paymentMethod}
  settings: {
    bakeryName: 'Eleven Sprinkles Bakery',
    ownerName: 'Owner',
    currency: 'KES',
    phone: '',
    address: '',
    lowStockAlerts: true,
  },
})

export function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (!raw) {
      const seeded = generateSeed()
      try { localStorage.setItem(DB_KEY, JSON.stringify(seeded)) } catch {}
      return seeded
    }
    return { ...emptyDB(), ...JSON.parse(raw) }
  } catch {
    return emptyDB()
  }
}

export function saveDB(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch (e) {
    console.warn('Could not save DB (storage full?):', e)
  }
}

export function loadUser() {
  try {
    const raw = sessionStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveUser(user) {
  if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user))
  else sessionStorage.removeItem(USER_KEY)
}

export function loadTheme() {
  return localStorage.getItem(THEME_KEY) || 'light'
}
export function saveTheme(t) {
  localStorage.setItem(THEME_KEY, t)
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export function today() {
  return new Date().toISOString().slice(0, 10)
}

// Demo accounts (real auth comes with Supabase later)
export const DEMO_USERS = [
  { username: 'owner', password: 'sprinkles', name: 'Bakery Owner', role: 'owner' },
  { username: 'staff', password: 'bake123', name: 'Counter Staff', role: 'staff' },
]