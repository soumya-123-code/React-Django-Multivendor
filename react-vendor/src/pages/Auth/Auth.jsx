import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../services/api'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function Auth({ mode = 'login' }) {
  const nav = useNavigate()
  const [form, setForm] = useState({
    username: mode === 'login' ? 'selem' : '',
    email: '',
    password: mode === 'login' ? 'Test123456!@#' : '',
    password2: '',
    phone: '',
  })
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await api('/vendor/login/', { method: 'POST', body: JSON.stringify({ username: form.username, password: form.password }) })
        nav('/')
      } else {
        await api('/vendor/register/', { method: 'POST', body: JSON.stringify({ ...form, password2: form.password2 || form.password }) })
        nav('/login')
      }
    } catch (ex) {
      setErr(ex.message || 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  const isLogin = mode === 'login'

  return (
    <div className="nest-login">
      <div className="nest-login-wrapper">
        <div className="nest-login-brand">
          <div className="nest-login-brand-mark">N</div>
          <h1>Nest <span>Vendor</span></h1>
          <p>Your multi-vendor marketplace dashboard. Manage products, orders, and grow your business all in one place.</p>
          <ul className="nest-login-features">
            <li><i className="fas fa-check" /> Easy product management with bulk actions</li>
            <li><i className="fas fa-check" /> Real-time order tracking and status updates</li>
            <li><i className="fas fa-check" /> Secure payout requests with bank/PayPal support</li>
            <li><i className="fas fa-check" /> Responsive dashboard works on any device</li>
          </ul>
        </div>
        <div className="nest-card" style={{ margin: 0, borderRadius: 0, boxShadow: 'none', border: 0 }}>
          <div className="nest-card-body">
            <h2 style={{ margin: 0 }}>{isLogin ? 'Welcome back' : 'Create vendor account'}</h2>
            <p className="nest-sub" style={{ margin: '0 0 28px' }}>
              {isLogin ? 'Sign in to manage your store' : 'Start selling on Nest in minutes'}
            </p>
            {err ? (
              <div className="nest-alert nest-alert-danger" style={{ marginBottom: 20 }}>
                <span><i className="fas fa-exclamation-circle" style={{ marginRight: 8 }} /> {err}</span>
              </div>
            ) : null}
            <form onSubmit={submit}>
              <Input
                id="auth-username"
                label="Username"
                icon="fa-user"
                placeholder="Your username"
                value={form.username}
                onChange={(e) => setField('username', e.target.value)}
                required
              />
              {!isLogin ? (
                <>
                  <Input
                    id="auth-email"
                    label="Email Address"
                    type="email"
                    icon="fa-envelope"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setField('email', e.target.value)}
                    required
                  />
                  <Input
                    id="auth-phone"
                    label="Phone Number"
                    type="tel"
                    icon="fa-phone"
                    placeholder="+1 234 567 8900"
                    value={form.phone}
                    onChange={(e) => setField('phone', e.target.value)}
                  />
                </>
              ) : null}
              <Input
                id="auth-password"
                label="Password"
                type="password"
                icon="fa-lock"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
                required
              />
              {!isLogin ? (
                <Input
                  id="auth-password2"
                  label="Confirm Password"
                  type="password"
                  icon="fa-lock"
                  placeholder="••••••••"
                  value={form.password2}
                  onChange={(e) => setField('password2', e.target.value)}
                  required
                />
              ) : null}
              <Button type="submit" variant="primary" icon="fa-right-to-bracket" loading={loading} style={{ width: '100%', marginTop: 6 }}>
                {isLogin ? 'Sign In' : 'Create Account'}
              </Button>
            </form>
            <p style={{ marginTop: 22, textAlign: 'center', fontSize: 13, color: 'var(--nest-muted)', fontWeight: 600 }}>
              {isLogin ? (
                <>Don't have an account? <Link to="/register" style={{ color: 'var(--nest-green)', fontWeight: 800, textDecoration: 'none' }}>Create one</Link></>
              ) : (
                <>Already registered? <Link to="/login" style={{ color: 'var(--nest-green)', fontWeight: 800, textDecoration: 'none' }}>Sign in</Link></>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
