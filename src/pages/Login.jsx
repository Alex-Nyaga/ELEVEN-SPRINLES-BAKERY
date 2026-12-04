import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Icon from '../components/Icon'

export default function Login() {
  const { login } = useApp()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e?.preventDefault()
    setErr('')
    if (!username || !password) { setErr('Please enter username and password.'); return }
    setBusy(true)
    const res = await login(username, password)
    setBusy(false)
    if (res.ok) navigate('/dashboard')
    else setErr(res.error)
  }

  return (
    <div className="auth">
      <div className="auth-wrap">
        <div className="auth-hero"><img src="/intro.png" alt="Eleven Sprinkles Bakery" /></div>
        <div className="auth-panel">
          <div className="auth-logo">
            <img src="/logo.jpg" alt="Eleven Sprinkles" />
            <div>
              <div className="auth-name">Eleven Sprinkles</div>
              <div className="auth-sub-name">Bakery Manager</div>
            </div>
          </div>
          <form className="auth-card" onSubmit={submit}>
          <h2>Sign in to continue</h2>
          {err && <div className="auth-err">{err}</div>}
          <label>Email or username</label>
          <input
            type="text" placeholder="Enter email or username" autoComplete="username"
            value={username} onChange={e => setUsername(e.target.value)}
          />
          <label>Password</label>
          <div className="pw-wrap">
            <input
              type={showPw ? 'text' : 'password'} placeholder="Enter password" autoComplete="current-password"
              value={password} onChange={e => setPassword(e.target.value)}
            />
            <button type="button" className="pw-toggle" onClick={() => setShowPw(s => !s)}>
              <Icon name={showPw ? 'eyeoff' : 'eye'} size={18} />
            </button>
          </div>
          <button className="btn-auth" disabled={busy}>{busy ? 'Signing in…' : 'Sign In →'}</button>
          </form>
        </div>
      </div>
    </div>
  )
}