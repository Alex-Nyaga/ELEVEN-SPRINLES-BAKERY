import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import {
  loadDB, saveDB, loadUser, saveUser, loadTheme, saveTheme,
  emptyDB, DEMO_USERS, uid, today,
} from '../lib/storage'
import { buildLedger } from '../lib/utils'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(loadUser())
  const [db, setDb] = useState(loadDB())
  const [theme, setTheme] = useState(loadTheme())

  // Live sync across tabs/windows (for mirroring on phone + laptop simulators)
  const bcRef = useRef(null)
  const skipPost = useRef(false)
  useEffect(() => {
    const bc = new BroadcastChannel('esb_sync')
    bcRef.current = bc
    bc.onmessage = (e) => {
      if (e.data?.type === 'db' && e.data.db) { skipPost.current = true; setDb(e.data.db) }
    }
    return () => bc.close()
  }, [])

  // Persist DB on every change + broadcast to other windows
  useEffect(() => {
    saveDB(db)
    if (skipPost.current) { skipPost.current = false; return }
    bcRef.current?.postMessage({ type: 'db', db })
  }, [db])

  // Apply theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    saveTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme(t => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  // ── Auth (demo; replace with Supabase later) ──────────────────────────────
  const login = useCallback(async (username, password) => {
    const u = DEMO_USERS.find(
      x => x.username.toLowerCase() === username.trim().toLowerCase() && x.password === password
    )
    if (!u) return { ok: false, error: 'Incorrect username or password.' }
    const session = { username: u.username, name: u.name, role: u.role }
    setUser(session)
    saveUser(session)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    saveUser(null)
  }, [])

  // ── Data mutations ────────────────────────────────────────────────────────
  const update = useCallback((fn) => {
    setDb(prev => {
      const next = typeof fn === 'function' ? fn(prev) : fn
      return next
    })
  }, [])

  const resetData = useCallback(() => setDb(emptyDB()), [])

  // Derived ledger
  const ledger = useMemo(() => buildLedger(db), [db])

  const value = {
    user, login, logout,
    db, setDb, update, resetData, ledger,
    theme, toggleTheme,
    uid, today,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}