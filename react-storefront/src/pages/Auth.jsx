import { useEffect, useState } from 'react'
import { useNavigate, Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { storeApi } from '../api'

export default function Auth({ mode }) {
  const { login, notify } = useStore()
  const navigate = useNavigate()
  const { uid, token } = useParams()
  const [form, setForm] = useState({ username: '', email: '', password: '', password2: '', captcha: '', captcha_key: '' })
  const [captcha, setCaptcha] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    if (mode === 'reset') storeApi.captcha().then(setCaptcha).catch(() => setCaptcha(null))
  }, [mode])
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (mode === 'login') {
        await login({ username: form.username, password: form.password })
        navigate('/account')
      } else if (mode === 'reset') {
        const d = await storeApi.passwordReset({ email: form.email, captcha_key: captcha?.captcha_key, captcha: form.captcha })
        notify(d.detail, 'success')
        if (d.reset_url) notify(d.reset_url, 'success')
      } else if (mode === 'confirm') {
        const d = await storeApi.passwordResetConfirm(uid, token, { new_password: form.password, new_password2: form.password2 })
        notify(d.detail, 'success')
        navigate('/login')
      } else {
        await storeApi.register(form)
        notify('Congratulations, your account has been created .', 'success')
        navigate('/login')
      }
    } catch (err) {
      setError(err.message)
    }
  }
  const title = mode === 'login' ? 'Login' : mode === 'reset' ? 'Reset password' : mode === 'confirm' ? 'Set a new password' : 'Create an Account'
  return (
    <main className="page-content pt-150 pb-150">
      <div className="container">
        <div className="row">
          <div className="col-xl-8 col-lg-10 col-md-12 m-auto">
            <div className="row">
              <div className="col-lg-6 col-md-8 m-auto">
                <div className="login_wrap widget-taber-content background-white">
                  <div className="padding_eight_all bg-white">
                    <h1 className="mb-10">{title}</h1>
                    <p className="font-sm text-muted mb-30">Don't have an account? {mode === 'login' ? <Link to="/register">Create here</Link> : <Link to="/login">Sign in</Link>}</p>
                    {error ? <div className="alert alert-danger">{error}</div> : null}
                    <form onSubmit={submit}>
                      {mode !== 'reset' && mode !== 'confirm' ? <input className="form-control mb-15" placeholder="Username or Email" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /> : null}
                      {mode === 'reset' || mode === 'register' ? <input className="form-control mb-15" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required={mode === 'reset'} /> : null}
                      {mode !== 'reset' ? <input className="form-control mb-15" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /> : null}
                      {mode === 'register' || mode === 'confirm' ? <input className="form-control mb-15" type="password" placeholder="Confirm password" value={form.password2} onChange={(e) => setForm({ ...form, password2: e.target.value })} /> : null}
                      {mode === 'reset' && captcha?.image_url ? (
                        <div className="mb-15">
                          <img src={captcha.image_url} alt="captcha" />
                          <input className="form-control mt-10" placeholder="Captcha" value={form.captcha} onChange={(e) => setForm({ ...form, captcha: e.target.value })} />
                        </div>
                      ) : null}
                      <button className="btn btn-heading btn-block hover-up" type="submit">{mode === 'login' ? 'Log in' : mode === 'reset' ? 'Send reset link' : mode === 'confirm' ? 'Save password' : 'Submit & Register'}</button>
                    </form>
                    {mode === 'login' ? <p className="mt-20"><Link to="/password-reset">Forgot password?</Link> · <Link to="/register">Create an Account</Link></p> : null}
                    {mode === 'register' ? <p className="mt-20">Already have an account? <Link to="/login">Login</Link></p> : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
