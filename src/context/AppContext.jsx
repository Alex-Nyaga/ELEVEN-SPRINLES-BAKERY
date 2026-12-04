import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import {
  loadDB, saveDB, loadUser, saveUser, loadTheme, saveTheme,
  emptyDB, DEMO_USERS, uid, today,
} from '../lib/storage'
import { buildLedger } from '../lib/utils'
import { supabase } from '../lib/supabase'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(loadUser())
  const [db, setDb] = useState(loadDB())
  const [theme, setTheme] = useState(loadTheme())
  const [remoteReady, setRemoteReady] = useState(!supabase)
  const [cloudUserId, setCloudUserId] = useState(user?.id || null)

  // Always resolve the Supabase user id from the stored session
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user
      if (u?.id) setCloudUserId(u.id)
    })
  }, [user?.username])

  // Load this user's cloud data on sign-in
  useEffect(() => {
    if (!supabase || !cloudUserId) { setRemoteReady(true); return }
    let alive = true
    setRemoteReady(false)
    supabase.from('bakery_data').select('data').eq('user_id', cloudUserId).maybeSingle()
      .then(({ data }) => {
        if (!alive) return
        if (data?.data) setDb({ ...emptyDB(), ...data.data })
        setRemoteReady(true)
      })
    return () => { alive = false }
  }, [cloudUserId])

  // Pull latest cloud data when the tab regains focus (multi-device)
  useEffect(() => {
    if (!supabase || !cloudUserId) return
    const onFocus = () => {
      supabase.from('bakery_data').select('data').eq('user_id', cloudUserId).maybeSingle()
        .then(({ data }) => { if (data?.data) setDb({ ...emptyDB(), ...data.data }) })
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [cloudUserId])

  // Persist locally + sync to cloud (debounced)
  useEffect(() => {
    if (!remoteReady) return
    saveDB(db)
    if (!supabase || !cloudUserId) return
    const t = setTimeout(() => {
      supabase.from('bakery_data').upsert({ user_id: cloudUserId, data: db, updated_at: new Date().toISOString() })
    }, 1000)
    return () => clearTimeout(t)
  }, [db, remoteReady, cloudUserId])

  // Apply theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    saveTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme(t => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  // â”€â”€ Auth (Supabase when configured, else demo) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const login = useCallback(async (email, password) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) return { ok: false, error: error.message }
      const session = {
        username: data.user.email,
        email: data.user.email,
        id: data.user.id,
        name: (data.user.user_metadata?.name) || data.user.email.split('@')[0],
        role: 'owner',
      }
      setUser(session); saveUser(session)
      return { ok: true }
    }
    const u = DEMO_USERS.find(
      x => x.username.toLowerCase() === email.trim().toLowerCase() && x.password === password
    )
    if (!u) return { ok: false, error: 'Incorrect email/username or password.' }
    const session = { username: u.username, name: u.name, role: u.role }
    setUser(session); saveUser(session)
    return { ok: true }
  }, [])

  const logout = useCallback(async () => {
    if (supabase) { try { await supabase.auth.signOut() } catch {} }
    setUser(null)
    saveUser(null)
  }, [])

  // Change password: confirm current, then set new (Supabase)
  const changePassword = useCallback(async (current, next) => {
    if (!supabase) return { ok: false, error: 'Supabase is not configured yet.' }
    const email = user?.email
    if (!email) return { ok: false, error: 'You are not signed in with Supabase.' }
    const { error: e1 } = await supabase.auth.signInWithPassword({ email, password: current })
    if (e1) return { ok: false, error: 'Current password is incorrect.' }
    const { error: e2 } = await supabase.auth.updateUser({ password: next })
    if (e2) return { ok: false, error: e2.message }
    return { ok: true }
  }, [user])

  // â”€â”€ Data mutations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
    user, login, logout, changePassword,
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

