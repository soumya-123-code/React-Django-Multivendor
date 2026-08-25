import { useState } from 'react'
import { api } from '../api'
import Shell from '../components/Shell'

function PasswordStrength({ value }) {
  let score = 0
  if (value.length >= 8) score++
  if (value.length >= 12) score++
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++
  if (/\d/.test(value)) score++
  if (/[^A-Za-z0-9]/.test(value)) score++
  const levels = [
    { label: 'Very Weak', color: 'var(--nest-danger)', pct: 10 },
    { label: 'Weak', color: '#f59758', pct: 30 },
    { label: 'Fair', color: 'var(--nest-gold)', pct: 55 },
    { label: 'Good', color: '#3bb77e', pct: 75 },
    { label: 'Strong', color: '#29a56c', pct: 100 },
  ]
  const lvl = value.length ? levels[Math.min(score, levels.length - 1)] : null
  return value.length ? (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 11, fontWeight: 700 }}>
        <span style={{ color: 'var(--nest-muted)' }}>Password strength</span>
        <span style={{ color: lvl.color }}>{lvl.label}</span>
      </div>
      <div style={{ height: 5, background: '#eef1f4', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${lvl.pct}%`, background: lvl.color, borderRadius: 3, transition: 'all .25s ease' }} />
      </div>
    </div>
  ) : null
}

export default function Password() {
  const [f, setF] = useState({ old_password: '', new_password1: '', new_password2: '' })
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    if (f.new_password1 !== f.new_password2) {
      setErr('New passwords do not match')
      return
    }
    if (f.new_password1.length < 8) {
      setErr('New password must be at least 8 characters')
      return
    }
    setErr('')
    setMsg('')
    setSaving(true)
    try {
      const d = await api('/auth/password/', { method: 'POST', body: JSON.stringify(f) })
      setMsg(d.detail || '✅ Password changed successfully!')
      setF({ old_password: '', new_password1: '', new_password2: '' })
    } catch (ex) {
      setErr(ex.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Shell title="Change Password">
      <div className="nest-page-head">
        <div>
          <h2>Change Password</h2>
          <p>Keep your account secure by updating your password regularly.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: 22 }}>
        <div className="nest-card" style={{ background: 'linear-gradient(135deg, var(--nest-navy) 0%, #1a2d3a 100%)', color: '#fff', border: 0 }}>
          <div className="nest-card-body" style={{ padding: 28 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: 'rgba(59,183,126,0.2)',
              color: 'var(--nest-green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, marginBottom: 18,
            }}>
              <i className="fas fa-shield-alt" />
            </div>
            <h3 style={{ margin: '0 0 10px', color: '#fff', fontSize: 18, fontWeight: 800 }}>Password Security</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
              A strong password helps keep your Nest Admin account and store data safe from unauthorized access.
            </p>
            <ul style={{
              listStyle: 'none',
              padding: 0, margin: 0,
              display: 'grid',
              gap: 10,
            }}>
              {[
                ['fa-check-circle', 'At least 8 characters'],
                ['fa-check-circle', 'Mix of uppercase & lowercase'],
                ['fa-check-circle', 'Include numbers and symbols'],
                ['fa-check-circle', 'Unique — not reused elsewhere'],
              ].map(([ic, t]) => (
                <li key={t} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: 600,
                }}>
                  <i className={`fas ${ic}`} style={{ color: 'var(--nest-green)', fontSize: 13 }} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="nest-card">
          <div className="nest-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 4, height: 22, borderRadius: 3, background: 'linear-gradient(180deg, var(--nest-green) 0%, var(--nest-green-dark) 100%)' }} />
              <h3 style={{ margin: 0 }}>Update Password</h3>
            </div>
          </div>
          <div className="nest-card-body">
            {err ? (
              <div className="nest-alert nest-alert-danger">
                <span><i className="fas fa-exclamation-triangle" style={{ marginRight: 8 }} /> {err}</span>
                <button type="button" className="nest-btn nest-btn-default" onClick={() => setErr('')}><i className="fas fa-times" /></button>
              </div>
            ) : null}
            {msg ? (
              <div className="nest-alert nest-alert-success">
                <span><i className="fas fa-check-circle" style={{ marginRight: 8 }} /> {msg}</span>
                <button type="button" className="nest-btn nest-btn-default" onClick={() => setMsg('')}><i className="fas fa-times" /></button>
              </div>
            ) : null}

            <form onSubmit={save}>
              <div className="form-group">
                <label htmlFor="old" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Current Password</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <i className="fas fa-lock" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--nest-muted)', fontSize: 13 }} />
                  <input
                    id="old"
                    className="form-control"
                    type={showOld ? 'text' : 'password'}
                    value={f.old_password}
                    onChange={(e) => setF({ ...f, old_password: e.target.value })}
                    required
                    placeholder="Enter your current password"
                    style={{ paddingLeft: 40 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowOld((s) => !s)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 0, color: 'var(--nest-muted)', cursor: 'pointer', fontSize: 14,
                      padding: '4px 6px',
                    }}
                    title={showOld ? 'Hide' : 'Show'}
                  >
                    <i className={`fas ${showOld ? 'fa-eye-slash' : 'fa-eye'}`} />
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="new1">New Password</label>
                <div style={{ position: 'relative' }}>
                  <i className="fas fa-key" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--nest-muted)', fontSize: 13 }} />
                  <input
                    id="new1"
                    className="form-control"
                    type={showNew ? 'text' : 'password'}
                    value={f.new_password1}
                    onChange={(e) => setF({ ...f, new_password1: e.target.value })}
                    required
                    placeholder="Create a new password"
                    style={{ paddingLeft: 40 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((s) => !s)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 0, color: 'var(--nest-muted)', cursor: 'pointer', fontSize: 14,
                      padding: '4px 6px',
                    }}
                    title={showNew ? 'Hide' : 'Show'}
                  >
                    <i className={`fas ${showNew ? 'fa-eye-slash' : 'fa-eye'}`} />
                  </button>
                </div>
                <PasswordStrength value={f.new_password1} />
              </div>

              <div className="form-group">
                <label htmlFor="new2">Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <i className="fas fa-key" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--nest-muted)', fontSize: 13 }} />
                  <input
                    id="new2"
                    className="form-control"
                    type={showConfirm ? 'text' : 'password'}
                    value={f.new_password2}
                    onChange={(e) => setF({ ...f, new_password2: e.target.value })}
                    required
                    placeholder="Re-type the new password"
                    style={{ paddingLeft: 40 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((s) => !s)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 0, color: 'var(--nest-muted)', cursor: 'pointer', fontSize: 14,
                      padding: '4px 6px',
                    }}
                    title={showConfirm ? 'Hide' : 'Show'}
                  >
                    <i className={`fas ${showConfirm ? 'fa-eye-slash' : 'fa-eye'}`} />
                  </button>
                </div>
                {f.new_password1 && f.new_password2 && f.new_password1 !== f.new_password2 && (
                  <div style={{ marginTop: 8, fontSize: 12, color: 'var(--nest-danger)', fontWeight: 700 }}>
                    <i className="fas fa-exclamation-circle" style={{ marginRight: 5 }} />
                    Passwords do not match
                  </div>
                )}
              </div>

              <div style={{
                marginTop: 24,
                paddingTop: 20,
                borderTop: '1px solid var(--nest-border-light)',
                display: 'flex',
                gap: 10,
                justifyContent: 'flex-end',
              }}>
                <button type="reset" className="nest-btn nest-btn-ghost" onClick={() => { setF({ old_password: '', new_password1: '', new_password2: '' }); setErr(''); setMsg('') }}>
                  <i className="fas fa-redo" /> Reset
                </button>
                <button className="nest-btn nest-btn-primary" disabled={saving}>
                  <i className={`fas ${saving ? 'fa-spinner fa-spin' : 'fa-save'}`} />
                  {saving ? ' Updating…' : ' Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Shell>
  )
}
