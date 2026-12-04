import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Bake from './pages/Bake'
import Sell from './pages/Sell'
import Products from './pages/Products'
import Recipes from './pages/Recipes'
import Ingredients from './pages/Ingredients'
import Expenses from './pages/Expenses'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

function Protected({ children }) {
  const { user } = useApp()
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const { user } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const navRef = useRef(null)

  // Mirror navigation across windows
  useEffect(() => {
    const bc = new BroadcastChannel('esb_nav')
    navRef.current = bc
    bc.onmessage = (e) => {
      const p = e.data?.path
      if (p && p !== window.location.pathname) navigate(p)
    }
    return () => bc.close()
  }, [navigate])

  useEffect(() => {
    navRef.current?.postMessage({ path: location.pathname })
  }, [location.pathname])

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/" element={<Protected><Layout /></Protected>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="bake" element={<Bake />} />
        <Route path="sell" element={<Sell />} />
        <Route path="products" element={<Products />} />
        <Route path="recipes" element={<Recipes />} />
        <Route path="ingredients" element={<Ingredients />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}