import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Login() {
  const nav = useNavigate()
  const [f, setF] = useState({ username: '', password: '' })
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!f.username.trim() || !f.password) {
      setErr('Please enter both username and password')
      return
    }
    setErr('')
    setLoading(true)
    try {
      const data = await api('/auth/login/', { method: 'POST', body: JSON.stringify(f) })
      if (data.role !== 'admin' && !data.user?.is_staff && !data.user?.is_superuser) {
        throw new Error('Staff access required. Please contact an administrator.')
      }
      nav('/')
    } catch (ex) {
      setErr(ex.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="nest-login">
      <div className="nest-login-wrapper">
        <div className="nest-login-brand">
          <div className="nest-login-brand-mark">N</div>
          <h1>Nest <span>Admin</span></h1>
          <p>Powerful multivendor ecommerce management platform for Nest — manage products, orders, vendors and more from one place.</p>
          <ul className="nest-login-features">
            <li><i className="fas fa-check" /> Manage products & categories</li>
            <li><i className="fas fa-check" /> Track orders & payments</li>
            <li><i className="fas fa-check" /> Vendors & permissions</li>
            <li><i className="fas fa-check" /> Marketing & analytics</li>
          </ul>
        </div>
        <div className="nest-card" style={{ borderRadius: 0, margin: 0, boxShadow: 'none', border: 0 }}>
          <div className="nest-card-body">
            <h2 style={{ margin: 0 }}>Welcome Back 👋</h2>
            <p className="nest-sub">Sign in to your Nest admin account</p>

            {err ? (
              <div className="nest-alert nest-alert-danger" style={{ marginBottom: 20 }}>
                <span>
                  <i className="fas fa-exclamation-circle" style={{ marginRight: 8 }} />
                  {err}
                </span>
                <button type="button" className="nest-btn nest-btn-default" onClick={() => setErr('')} aria-label="Close">
                  <i className="fas fa-times" />
                </button>
              </div>
            ) : null}

            <form onSubmit={submit}>
              <div className="form-group">
                <label htmlFor="username">
                  <i className="fas fa-user" style={{ marginRight: 6, color: 'var(--nest-muted)', fontSize: 12 }} />
                  Username or Email
                </label>
                <input
                  id="username"
                  className="form-control"
                  placeholder="admin@example.com"
                  autoComplete="username"
                  value={f.username}
                  onChange={(e) => setF({ ...f, username: e.target.value })}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="password" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    <i className="fas fa-lock" style={{ marginRight: 6, color: 'var(--nest-muted)', fontSize: 12 }} />
                    Password
                  </span>
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    style={{ background: 'none', border: 0, color: 'var(--nest-green)', fontSize: 12, cursor: 'pointer', fontWeight: 700, padding: 0 }}
                  >
                    <i className={`fas ${show ? 'fa-eye-slash' : 'fa-eye'}`} style={{ marginRight: 4 }} />
                    {show ? 'Hide' : 'Show'}
                  </button>
                </label>
                <input
                  id="password"
                  className="form-control"
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  value={f.password}
                  onChange={(e) => setF({ ...f, password: e.target.value })}
                  disabled={loading}
                />
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
                fontSize: 13,
              }}>
                <label className="nest-checkbox-wrap" style={{ margin: 0 }}>
                  <input type="checkbox" style={{ width: 16, height: 16 }} />
                  <span>Remember me</span>
                </label>
                <a href="#" style={{ color: 'var(--nest-green)', textDecoration: 'none', fontWeight: 700 }} onClick={(e) => e.preventDefault()}>
                  Forgot password?
                </a>
              </div>
              <button className="nest-btn nest-btn-primary" disabled={loading} style={{ width: '100%', padding: '12px 20px', fontSize: 15 }}>
                <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-sign-in-alt'}`} style={{ marginRight: 6 }} />
                {loading ? 'Signing in…' : 'Sign In to Dashboard'}
              </button>
            </form>

            <div style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: '1px solid var(--nest-border-light)',
              textAlign: 'center',
              color: 'var(--nest-muted)',
              fontSize: 12,
              fontWeight: 600,
            }}>
              © {new Date().getFullYear()} Nest Multivendor. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
