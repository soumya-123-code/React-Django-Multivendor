import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import Shell from '../../components/Shell'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import Loader from '../../components/ui/Loader'
import Modal from '../../components/ui/Modal'
import Switch from '../../components/ui/Switch'
import Toast, { toast } from '../../components/ui/Toast'
import { formatDate } from '../../utils/helpers'

const SECTIONS = [
  { id: 'basic', label: 'Basic Info', icon: 'fa-user' },
  { id: 'status', label: 'Account Status', icon: 'fa-shield-alt' },
  { id: 'groups', label: 'Groups', icon: 'fa-users-cog' },
  { id: 'permissions', label: 'Permissions', icon: 'fa-key' },
  { id: 'security', label: 'Security', icon: 'fa-lock' },
  { id: 'dates', label: 'Important Dates', icon: 'fa-calendar-alt' },
  { id: 'danger', label: 'Danger Zone', icon: 'fa-exclamation-triangle' },
]

const CRUD_ICONS = { add: 'fa-plus', view: 'fa-eye', change: 'fa-pen', delete: 'fa-trash' }
const CRUD_LABELS = { add: 'Add', view: 'View', change: 'Edit', delete: 'Delete' }

const APP_LABEL_MAP = {
  auth: 'Users & Groups', accounts: 'Accounts', admin: 'Admin Logs', blog: 'Blog',
  categories: 'Catalog / Categories', contact: 'Contact', currencies: 'Currency',
  home: 'Homepage', newsletters: 'Newsletters', orders: 'Orders', pages: 'Content / Pages',
  payments: 'Payments', products: 'Catalog / Products', reports: 'Reports',
  sessions: 'Sessions', settings: 'Settings', suppliers: 'Suppliers',
}

const TONES = { green: 'green', blue: 'blue', purple: 'purple', orange: 'orange', red: 'red' }

function appLabel(app) {
  if (!app) return 'Other'
  const key = String(app).toLowerCase()
  return APP_LABEL_MAP[key] || String(app).replace(/^./, (c) => c.toUpperCase()).replace(/_/g, ' ')
}

function modelLabel(model) {
  return String(model || '').replace(/(^|_|\s)([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/_/g, ' ')
}

function PermissionMatrix({ perms, chosenIds, onChange, search }) {
  const q = (search || '').trim().toLowerCase()
  const grouped = useMemo(() => {
    const g = new Map()
    perms.forEach((p) => {
      const app = p.content_type?.app_label || 'misc'
      const model = p.content_type?.model || 'item'
      const key = `${app}::${model}`
      if (!g.has(key)) g.set(key, { app, model, rows: [] })
      const actionMatch = (p.name || '').match(/^Can\s+(add|change|delete|view)\s*/i)
      const action = actionMatch ? actionMatch[1].toLowerCase() : 'view'
      g.get(key).rows.push({ ...p, action })
    })
    const out = Array.from(g.values())
      .map((block) => {
        const actionMap = new Map(block.rows.map((r) => [r.action, r]))
        return { ...block, actionMap, title: `${appLabel(block.app)} / ${modelLabel(block.model)}` }
      })
      .filter((b) => !q || b.title.toLowerCase().includes(q) || b.app.toLowerCase().includes(q) || b.model.toLowerCase().includes(q))
      .sort((a, b) => a.title.localeCompare(b.title))
    return out
  }, [perms, q])

  if (!grouped.length) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--nest-muted)' }}>
        <i className="fas fa-search" style={{ fontSize: 28, opacity: 0.4 }} />
        <div style={{ marginTop: 8 }}>No permissions match your filter.</div>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
      {grouped.map((block) => {
        const actions = ['add', 'view', 'change', 'delete']
        return (
          <div key={`${block.app}-${block.model}`} style={{
            border: '1px solid var(--nest-border-light)',
            borderRadius: 12,
            padding: 16,
            background: '#fff',
            boxShadow: 'var(--nest-shadow-sm)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 10 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--nest-heading)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <i className="fas fa-folder-open" style={{ color: 'var(--nest-green)' }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{modelLabel(block.model)}</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--nest-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 2 }}>
                  {appLabel(block.app)}
                </div>
              </div>
              {(() => {
                const permIds = actions.map((a) => block.actionMap.get(a)?.id).filter(Boolean)
                const chosenCount = permIds.filter((pid) => chosenIds.includes(pid)).length
                const allOn = permIds.length > 0 && chosenCount === permIds.length
                return (
                  <Button size="sm" variant={allOn ? 'primary' : 'ghost'} onClick={() => {
                    if (allOn) onChange(chosenIds.filter((id) => !permIds.includes(id)))
                    else onChange(Array.from(new Set([...chosenIds, ...permIds])))
                  }}>
                    {allOn ? 'Clear all' : 'Choose all'}
                  </Button>
                )
              })()}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              {actions.map((a) => {
                const perm = block.actionMap.get(a)
                const pid = perm?.id
                const checked = !!pid && chosenIds.includes(pid)
                const icon = CRUD_ICONS[a] || 'fa-cog'
                const label = CRUD_LABELS[a]
                return (
                  <label key={a} style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: checked ? 'var(--nest-green-light)' : '#f8fafc',
                    color: checked ? '#1b7a4e' : 'var(--nest-text)',
                    border: `1px solid ${checked ? 'rgba(59,183,126,0.35)' : 'var(--nest-border-light)'}`,
                    cursor: perm ? 'pointer' : 'not-allowed',
                    opacity: perm ? 1 : 0.4,
                    fontWeight: 700,
                    fontSize: 12,
                    userSelect: 'none',
                    transition: 'all .15s ease',
                  }}>
                    <input
                      type="checkbox"
                      style={{ accentColor: 'var(--nest-green)' }}
                      disabled={!perm}
                      checked={checked}
                      onChange={(e) => {
                        if (!pid) return
                        if (e.target.checked) onChange(Array.from(new Set([...chosenIds, pid])))
                        else onChange(chosenIds.filter((id) => id !== pid))
                      }}
                    />
                    <i className={`fas ${icon}`} style={{ fontSize: 12 }} />
                    {label}
                  </label>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function UserForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const isNew = !id || id === 'new'
  const [activeSection, setActiveSection] = useState('basic')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [showPwd, setShowPwd] = useState({ p1: false, p2: false })

  const [item, setItem] = useState({
    username: '', first_name: '', last_name: '', email: '',
    is_active: true, is_staff: false, is_superuser: false,
    groups: [], user_permissions: [],
    last_login: null, date_joined: null,
  })
  const [pwd, setPwd] = useState({ new1: '', new2: '' })
  const [allGroups, setAllGroups] = useState([])
  const [allPerms, setAllPerms] = useState([])
  const [chosenGroupIds, setChosenGroupIds] = useState([])
  const [chosenPerms, setChosenPerms] = useState([])
  const [permSearch, setPermSearch] = useState('')
  const [groupSearch, setGroupSearch] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    Promise.all([
      api('/admin/groups/?limit=200').then((d) => (Array.isArray(d) ? d : (d.results || []))).catch(() => []),
      api('/admin/groups/permissions/').catch(async () => {
        try {
          const res = await api('/admin/groups/?limit=1').catch(() => ({ results: [] }))
          return (res.results || []).flatMap((g) => g.permissions || [])
        } catch { return [] }
      }),
      !isNew ? api(`/admin/users/${id}/`).catch((e) => { setError(e.message || 'Failed to load user'); return null }) : Promise.resolve(null),
    ]).then(([groups, perms, user]) => {
      setAllGroups(Array.isArray(groups) ? groups : [])
      setAllPerms(Array.isArray(perms) ? perms : [])
      if (user) {
        setItem((prev) => ({
          ...prev,
          ...user,
          groups: user.groups || [],
          user_permissions: user.user_permissions || [],
          last_login: user.last_login || null,
          date_joined: user.date_joined || null,
        }))
        const extractIds = (arr) => (Array.isArray(arr) ? arr.map((x) => (typeof x === 'object' ? x.id : x)).map(Number).filter(Boolean) : [])
        setChosenGroupIds(extractIds(user.groups))
        setChosenPerms(extractIds(user.user_permissions))
      }
    }).catch((e) => setError(e.message || 'Failed to load dependencies'))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isNew])

  const availableGroups = allGroups.filter((g) => {
    const notChosen = !chosenGroupIds.includes(Number(g.id))
    if (!groupSearch.trim()) return notChosen
    return notChosen && String(g.name || '').toLowerCase().includes(groupSearch.trim().toLowerCase())
  })
  const selectedGroups = allGroups.filter((g) => chosenGroupIds.includes(Number(g.id)))

  const patchField = (k, v) => setItem((prev) => ({ ...prev, [k]: v }))

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      if (!item.username.trim()) throw new Error('Username is required.')
      const payload = {
        username: item.username.trim(),
        first_name: item.first_name || '',
        last_name: item.last_name || '',
        email: item.email || '',
        is_active: !!item.is_active,
        is_staff: !!item.is_staff,
        is_superuser: !!item.is_superuser,
        groups: chosenGroupIds,
        user_permissions: chosenPerms,
      }
      if (pwd.new1) {
        if (pwd.new1.length < 6) throw new Error('Password must be at least 6 characters.')
        if (pwd.new1 !== pwd.new2) throw new Error('Passwords do not match.')
        payload.password = pwd.new1
      }
      if (isNew) {
        const created = await api('/admin/users/', {
          method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' },
        })
        toast(`User ${created.username || 'account'} created`, 'success')
        nav(`/r/users/${created.id}`)
      } else {
        const saved = await api(`/admin/users/${id}/`, {
          method: 'PATCH', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' },
        })
        toast(`Saved changes to ${saved.username || 'user'}`, 'success')
        setPwd({ new1: '', new2: '' })
      }
    } catch (e) {
      setError(e.message || 'Failed to save.')
      toast(e.message || 'Save failed.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const removeUser = async () => {
    try {
      await api(`/admin/users/${id}/`, { method: 'DELETE' })
      toast(`User ${item.username || 'account'} deleted`, 'success')
      nav('/r/users')
    } catch (e) {
      setError(e.message || 'Delete failed.')
      toast(e.message || 'Delete failed.', 'error')
    }
  }

  const addGroup = (g) => setChosenGroupIds((prev) => Array.from(new Set([...prev, Number(g.id)])))
  const removeGroup = (g) => setChosenGroupIds((prev) => prev.filter((x) => x !== Number(g.id)))

  if (loading) {
    return (
      <Shell title={isNew ? 'New User' : 'Edit User'}>
        <div style={{ padding: 60 }}>
          <Loader rows={6} label="Loading user…" />
        </div>
      </Shell>
    )
  }

  const headerTitle = isNew ? 'New User' : (item.username ? `@${item.username}` : 'User')

  return (
    <Shell title={isNew ? 'New User' : `Edit ${item.username || 'User'}`}>
      <Toast />
      <div className="nest-page-head">
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', minWidth: 0 }}>
          <Avatar name={`${item.first_name || ''} ${item.last_name || item.username || 'U'}`} size={56} />
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0 }}>{headerTitle}</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--nest-muted)', fontSize: 14 }}>
              {isNew ? 'Create a new user account' : `${item.email || 'No email set'}${item.is_superuser ? ' · Superuser' : item.is_staff ? ' · Staff' : ''}`}
              {!isNew && (
                <>
                  <span style={{ margin: '0 6px' }}>·</span>
                  <Badge tone={item.is_active ? 'success' : 'danger'}>{item.is_active ? 'Active' : 'Disabled'}</Badge>
                </>
              )}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/r/users" className="nest-btn nest-btn-ghost"><i className="fas fa-arrow-left" /> Back to Users</Link>
          <Button variant="primary" loading={saving} onClick={save}>
            {isNew ? 'Create User' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {error ? (
        <div style={{ padding: '12px 16px', borderRadius: 12, marginBottom: 18, fontWeight: 600 }} className="nest-alert-danger">
          <i className="fas fa-exclamation-circle" /> {error}
        </div>
      ) : null}

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ width: 260, flexShrink: 0, position: 'sticky', top: 16 }} className="nest-desktop-only">
          <Card tone={TONES.green}>
            <Card.Head title={<strong style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.6 }}>Sections</strong>} />
            <Card.Body style={{ padding: 10 }}>
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSection(s.id)}
                    style={{
                      border: 0, textAlign: 'left', cursor: 'pointer', width: '100%',
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '10px 12px', borderRadius: 10,
                      color: activeSection === s.id ? 'var(--nest-green)' : 'var(--nest-text)',
                      background: activeSection === s.id ? 'var(--nest-green-light)' : 'transparent',
                      fontWeight: 700, fontSize: 13,
                    }}
                  >
                    <i className={`fas ${s.icon}`} style={{ width: 18, textAlign: 'center' }} />
                    {s.label}
                    {s.id === 'groups' && selectedGroups.length ? (
                      <span className="nest-badge-info" style={{ marginLeft: 'auto', padding: '2px 8px', borderRadius: 999 }}>{selectedGroups.length}</span>
                    ) : null}
                    {s.id === 'permissions' && chosenPerms.length ? (
                      <span className="nest-badge-info" style={{ marginLeft: 'auto', padding: '2px 8px', borderRadius: 999 }}>{chosenPerms.length}</span>
                    ) : null}
                  </button>
                ))}
              </nav>
            </Card.Body>
          </Card>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            display: 'inline-flex', gap: 4, padding: 4,
            background: '#f1f5f9', borderRadius: 12, marginBottom: 18, overflowX: 'auto', maxWidth: '100%',
          }} className="nest-mobile-only">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSection(s.id)}
                style={{
                  border: 0, cursor: 'pointer', padding: '8px 12px', borderRadius: 8,
                  background: activeSection === s.id ? '#fff' : 'transparent',
                  color: activeSection === s.id ? 'var(--nest-green)' : 'var(--nest-text)',
                  fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap',
                  boxShadow: activeSection === s.id ? 'var(--nest-shadow-sm)' : 'none',
                }}
              >
                <i className={`fas ${s.icon}`} style={{ marginRight: 6 }} /> {s.label}
              </button>
            ))}
          </div>

          {activeSection === 'basic' && (
            <Card tone={TONES.green}>
              <Card.Head
                title={<><i className="fas fa-user" style={{ color: 'var(--nest-green)', marginRight: 10 }} />Basic Information</>}
                subtitle="Required fields are marked"
              />
              <Card.Body>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18 }}>
                  <Input label="Username" required value={item.username} onChange={(e) => patchField('username', e.target.value)} icon="fa-user" placeholder="e.g. john_doe" />
                  <Input label="Email Address" type="email" value={item.email} onChange={(e) => patchField('email', e.target.value)} icon="fa-envelope" placeholder="name@example.com" />
                  <Input label="First Name" value={item.first_name} onChange={(e) => patchField('first_name', e.target.value)} placeholder="John" />
                  <Input label="Last Name" value={item.last_name} onChange={(e) => patchField('last_name', e.target.value)} placeholder="Doe" />
                </div>
                <div style={{ marginTop: 22, padding: 16, borderRadius: 12, background: 'var(--nest-cream)', border: '1px solid rgba(253,192,64,0.25)' }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <i className="fas fa-lightbulb" style={{ color: 'var(--nest-gold)', marginTop: 2 }} />
                    <div style={{ fontSize: 13, color: '#7c5e10', lineHeight: 1.55 }}>
                      <strong>Tip:</strong> Use the <strong>Security</strong> section to set or change a password. Password fields are only submitted to the server when you provide a value (so existing hashes are never wiped).
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}

          {activeSection === 'status' && (
            <Card tone={TONES.purple}>
              <Card.Head title={<><i className="fas fa-shield-alt" style={{ color: 'var(--nest-purple)', marginRight: 10 }} />Account Status</>} />
              <Card.Body>
                <div style={{ display: 'grid', gap: 10 }}>
                  {[
                    { k: 'is_active', label: 'Account Active', desc: 'Disable to prevent the user from signing in.', icon: 'fa-check-circle' },
                    { k: 'is_staff', label: 'Staff Status', desc: 'Grants access to this admin panel.', icon: 'fa-user-tie' },
                    { k: 'is_superuser', label: 'Superuser Status', desc: 'Grants ALL permissions automatically (ignores groups & direct permissions).', icon: 'fa-user-shield' },
                  ].map((row) => (
                    <div key={row.k} style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: 16, borderRadius: 12,
                      background: item[row.k] ? 'var(--nest-green-light)' : '#fff',
                      border: `1px solid ${item[row.k] ? 'rgba(59,183,126,0.3)' : 'var(--nest-border-light)'}`,
                      transition: 'all .2s ease',
                    }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: 12,
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        background: item[row.k] ? 'var(--nest-green)' : 'var(--nest-neutral-light)',
                        color: item[row.k] ? '#fff' : '#64748b',
                        boxShadow: item[row.k] ? '0 3px 10px rgba(59,183,126,0.35)' : 'none',
                      }}>
                        <i className={`fas ${row.icon}`} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--nest-heading)' }}>{row.label}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--nest-muted)' }}>{row.desc}</div>
                      </div>
                      <Switch checked={!!item[row.k]} onChange={(v) => patchField(row.k, v)} />
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          )}

          {activeSection === 'groups' && (
            <Card tone={TONES.blue}>
              <Card.Head
                title={<><i className="fas fa-users-cog" style={{ color: 'var(--nest-info)', marginRight: 10 }} />Groups</>}
                subtitle={`${selectedGroups.length} assigned`}
              />
              <Card.Body>
                <div style={{
                  display: 'flex', border: '1px solid var(--nest-border-light)', borderRadius: 14, overflow: 'hidden', gap: 0,
                }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--nest-border-light)', background: '#fbfcfd' }}>
                      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 0.8, textTransform: 'uppercase', color: 'var(--nest-muted)', marginBottom: 8 }}>Available Groups</div>
                      <Input placeholder="Search groups…" icon="fa-search" value={groupSearch} onChange={(e) => setGroupSearch(e.target.value)} />
                    </div>
                    <div style={{ maxHeight: 380, overflowY: 'auto', padding: 8 }}>
                      {!availableGroups.length ? (
                        <div style={{ padding: 30, textAlign: 'center', color: 'var(--nest-muted)', fontSize: 13 }}>
                          <i className="fas fa-inbox" style={{ fontSize: 28, opacity: 0.4, display: 'block', margin: '0 auto 10px' }} />
                          {groupSearch ? 'No groups match your search.' : 'All groups are already assigned to this user.'}
                        </div>
                      ) : availableGroups.map((g) => (
                        <div key={g.id} style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '9px 12px', borderRadius: 9, marginBottom: 4,
                          cursor: 'pointer',
                        }} onClick={() => addGroup(g)}>
                          <div style={{
                            width: 30, height: 30, borderRadius: 8,
                            background: 'var(--nest-info-light)', color: 'var(--nest-info)',
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800,
                          }}>
                            {(g.name || 'G').slice(0, 1).toUpperCase()}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--nest-heading)' }}>{g.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--nest-muted)' }}>
                              {Array.isArray(g.permissions) ? `${g.permissions.length} permissions` : 'Group'}
                            </div>
                          </div>
                          <button type="button" className="nest-btn nest-btn-primary nest-btn-sm" style={{ padding: '6px 10px' }} onClick={(e) => { e.stopPropagation(); addGroup(g) }}>
                            <i className="fas fa-plus" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div style={{
                      padding: 12, borderTop: '1px solid var(--nest-border-light)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fbfcfd',
                    }}>
                      <div style={{ fontSize: 12, color: 'var(--nest-muted)' }}>
                        {availableGroups.length} groups available
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={!availableGroups.length}
                        onClick={() => setChosenGroupIds(Array.from(new Set([...chosenGroupIds, ...allGroups.map((g) => Number(g.id))])))}
                      >
                        Choose all
                      </Button>
                    </div>
                  </div>

                  <div style={{ width: 56, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', borderLeft: '1px solid var(--nest-border-light)', borderRight: '1px solid var(--nest-border-light)' }} className="nest-desktop-only">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, color: 'var(--nest-muted)' }}>
                      <i className="fas fa-arrow-right" />
                      <i className="fas fa-arrow-left" />
                    </div>
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, background: '#f8fbf9' }}>
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--nest-border-light)' }}>
                      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 0.8, textTransform: 'uppercase', color: 'var(--nest-green)', marginBottom: 8 }}>Assigned Groups</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {selectedGroups.length ? selectedGroups.map((g) => (
                          <span key={g.id} className="nest-badge-success" style={{ padding: '3px 10px', borderRadius: 999 }}>
                            <i className="fas fa-folder" style={{ fontSize: 10.5, marginRight: 6 }} /> {g.name}
                          </span>
                        )) : <span style={{ fontSize: 12, color: 'var(--nest-muted)' }}>No groups assigned yet.</span>}
                      </div>
                    </div>
                    <div style={{ maxHeight: 380, overflowY: 'auto', padding: 8 }}>
                      {!selectedGroups.length ? (
                        <div style={{ padding: 30, textAlign: 'center', color: 'var(--nest-muted)', fontSize: 13 }}>
                          <i className="fas fa-users" style={{ fontSize: 28, opacity: 0.35, display: 'block', margin: '0 auto 10px', color: 'var(--nest-green)' }} />
                          Assign groups to inherit their permissions.
                        </div>
                      ) : selectedGroups.map((g) => (
                        <div key={g.id} style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '9px 12px', borderRadius: 9, marginBottom: 4,
                          background: '#fff', border: '1px solid rgba(59,183,126,0.25)',
                          cursor: 'pointer',
                        }} onClick={() => removeGroup(g)}>
                          <div style={{
                            width: 30, height: 30, borderRadius: 8,
                            background: 'var(--nest-green-light)', color: 'var(--nest-green)',
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800,
                          }}>
                            {(g.name || 'G').slice(0, 1).toUpperCase()}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--nest-heading)' }}>{g.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--nest-muted)' }}>
                              {Array.isArray(g.permissions) ? `${g.permissions.length} permissions` : 'Group'}
                            </div>
                          </div>
                          <button type="button" className="nest-btn nest-btn-danger nest-btn-sm" style={{ padding: '6px 10px' }} onClick={(e) => { e.stopPropagation(); removeGroup(g) }}>
                            <i className="fas fa-times" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div style={{
                      padding: 12, borderTop: '1px solid var(--nest-border-light)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                      <div style={{ fontSize: 12, color: 'var(--nest-muted)' }}>
                        {selectedGroups.length} group{selectedGroups.length === 1 ? '' : 's'} assigned
                      </div>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={!selectedGroups.length}
                        onClick={() => setChosenGroupIds([])}
                      >
                        Remove all
                      </Button>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}

          {activeSection === 'permissions' && (
            <Card tone={TONES.green}>
              <Card.Head
                title={<><i className="fas fa-key" style={{ color: 'var(--nest-green)', marginRight: 10 }} />Permissions</>}
                subtitle={`${chosenPerms.length} explicit permissions`}
              >
                <div style={{ maxWidth: 340, width: '100%' }}>
                  <Input placeholder="Search apps / models…" icon="fa-search" value={permSearch} onChange={(e) => setPermSearch(e.target.value)} />
                </div>
              </Card.Head>
              <Card.Body>
                <div style={{
                  padding: '14px 16px', borderRadius: 12, marginBottom: 18,
                  background: item.is_superuser ? 'var(--nest-warning-light)' : 'var(--nest-info-light)',
                  border: `1px solid ${item.is_superuser ? 'rgba(245,151,88,0.3)' : 'rgba(59,130,246,0.25)'}`,
                }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <i className={`fas ${item.is_superuser ? 'fa-crown' : 'fa-info-circle'}`} style={{ color: item.is_superuser ? '#c2410c' : 'var(--nest-info)', marginTop: 2 }} />
                    <div style={{ fontSize: 13, color: item.is_superuser ? '#9a3412' : '#1e40af', lineHeight: 1.55 }}>
                      {item.is_superuser ? (
                        <><strong>Superuser access is enabled.</strong> This user has ALL permissions regardless of what is selected below. Disable Superuser Status on this form to use the fine-grained permission matrix.</>
                      ) : (
                        <>Permissions are granted two ways: <strong>Group membership</strong> (Groups section) + <strong>direct user permissions</strong> (choose below). The matrix groups permissions by module with the standard Add / View / Edit / Delete actions.</>
                      )}
                    </div>
                  </div>
                </div>
                <PermissionMatrix
                  perms={allPerms}
                  chosenIds={chosenPerms}
                  onChange={setChosenPerms}
                  search={permSearch}
                />
              </Card.Body>
              <Card.Foot>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ fontSize: 13, color: 'var(--nest-muted)', fontWeight: 600 }}>
                    <i className="fas fa-check-circle" style={{ color: 'var(--nest-green)', marginRight: 6 }} />
                    {chosenPerms.length} permission{chosenPerms.length === 1 ? '' : 's'} selected directly on this user
                    {allPerms.length ? ` · ${allPerms.length} total available` : ''}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button size="sm" variant="ghost" disabled={!chosenPerms.length} onClick={() => setChosenPerms([])}>Clear all</Button>
                    <Button size="sm" variant="primary" onClick={save} loading={saving}>Save permissions</Button>
                  </div>
                </div>
              </Card.Foot>
            </Card>
          )}

          {activeSection === 'security' && (
            <Card tone={TONES.purple}>
              <Card.Head title={<><i className="fas fa-lock" style={{ color: 'var(--nest-purple)', marginRight: 10 }} />Security</>} subtitle="Password" />
              <Card.Body>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18 }}>
                  <Input
                    label={isNew ? 'Initial Password' : 'New Password'}
                    icon="fa-key"
                    type={showPwd.p1 ? 'text' : 'password'}
                    value={pwd.new1}
                    onChange={(e) => setPwd({ ...pwd, new1: e.target.value })}
                    hint={isNew ? 'Leave blank to require a password reset on first sign in.' : 'Leave blank to keep the current password.'}
                    trailing={
                      <button
                        type="button"
                        onClick={() => setShowPwd({ ...showPwd, p1: !showPwd.p1 })}
                        style={{
                          position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                          border: 0, background: 'transparent', color: 'var(--nest-muted)', cursor: 'pointer',
                        }}
                      >
                        <i className={`fas ${showPwd.p1 ? 'fa-eye-slash' : 'fa-eye'}`} />
                      </button>
                    }
                  />
                  <Input
                    label="Confirm New Password"
                    icon="fa-lock"
                    type={showPwd.p2 ? 'text' : 'password'}
                    value={pwd.new2}
                    onChange={(e) => setPwd({ ...pwd, new2: e.target.value })}
                    error={pwd.new1 && pwd.new2 && pwd.new1 !== pwd.new2 ? 'Passwords do not match.' : ''}
                    trailing={
                      <button
                        type="button"
                        onClick={() => setShowPwd({ ...showPwd, p2: !showPwd.p2 })}
                        style={{
                          position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                          border: 0, background: 'transparent', color: 'var(--nest-muted)', cursor: 'pointer',
                        }}
                      >
                        <i className={`fas ${showPwd.p2 ? 'fa-eye-slash' : 'fa-eye'}`} />
                      </button>
                    }
                  />
                </div>
                <div style={{
                  marginTop: 20, padding: 18, borderRadius: 12,
                  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                  color: '#e2e8f0',
                }}>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: 'rgba(59,183,126,0.18)', color: 'var(--nest-green)',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <i className="fas fa-user-secret" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, color: '#fff', fontSize: 15, marginBottom: 6 }}>Password best practices</div>
                      <ul style={{ margin: 0, paddingLeft: 18, color: '#cbd5e1', fontSize: 13, lineHeight: 1.7 }}>
                        <li>Use at least 12 characters combining letters, numbers and symbols</li>
                        <li>Avoid reused passwords from other sites</li>
                        <li>For existing users, prefer sending password reset links rather than setting passwords directly</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}

          {activeSection === 'dates' && (
            <Card tone={TONES.orange}>
              <Card.Head title={<><i className="fas fa-calendar-alt" style={{ color: 'var(--nest-gold)', marginRight: 10 }} />Important Dates</>} />
              <Card.Body>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                  {[
                    { label: 'Account Created', value: item.date_joined, icon: 'fa-birthday-cake', tone: 'var(--nest-green)' },
                    { label: 'Last Login', value: item.last_login, icon: 'fa-sign-in-alt', tone: 'var(--nest-info)', emptyLabel: 'Never logged in' },
                  ].map((row) => (
                    <div key={row.label} style={{
                      padding: 18, borderRadius: 14, background: '#fff',
                      border: '1px solid var(--nest-border-light)', boxShadow: 'var(--nest-shadow-sm)',
                    }}>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: 10,
                          background: `${row.tone}14`, color: row.tone,
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <i className={`fas ${row.icon}`} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--nest-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>{row.label}</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--nest-heading)', marginTop: 2 }}>
                            {row.value ? formatDate(row.value) : <span style={{ color: 'var(--nest-muted)', fontStyle: 'italic' }}>{row.emptyLabel || '—'}</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {!isNew && (
                    <div style={{
                      padding: 18, borderRadius: 14,
                      background: 'linear-gradient(135deg, var(--nest-cream) 0%, #fff8e7 100%)',
                      border: '1px solid rgba(253,192,64,0.3)',
                    }}>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: 10,
                          background: 'rgba(253,192,64,0.25)', color: '#b47910',
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <i className="fas fa-fingerprint" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: '#b47910', textTransform: 'uppercase', letterSpacing: 0.6 }}>User ID</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: '#4a3305' }}>#{item.id ?? '—'}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card.Body>
            </Card>
          )}

          {activeSection === 'danger' && (
            isNew ? (
              <Card>
                <Card.Body>
                  <div style={{ padding: 26, textAlign: 'center', color: 'var(--nest-muted)' }}>
                    <i className="fas fa-save" style={{ fontSize: 32, opacity: 0.4 }} />
                    <div style={{ marginTop: 10, color: 'var(--nest-heading)', fontWeight: 800 }}>Create the user first</div>
                    <div style={{ marginTop: 6, fontSize: 13 }}>Danger-zone actions appear after the account exists in the database.</div>
                  </div>
                </Card.Body>
              </Card>
            ) : (
              <Card tone={TONES.red}>
                <Card.Head
                  title={<><i className="fas fa-exclamation-triangle" style={{ color: 'var(--nest-danger)', marginRight: 10 }} />Danger Zone</>}
                  subtitle="Irreversible"
                />
                <Card.Body>
                  <div style={{
                    padding: 22, borderRadius: 14,
                    background: 'linear-gradient(180deg, var(--nest-danger-light) 0%, #fff 100%)',
                    border: '1px solid rgba(247,75,129,0.25)',
                  }}>
                    <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
                      <div style={{
                        width: 58, height: 58, borderRadius: '50%',
                        background: 'var(--nest-danger)', color: '#fff',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 6px 20px rgba(247,75,129,0.35)',
                        fontSize: 24, flexShrink: 0,
                      }}>
                        <i className="fas fa-user-slash" />
                      </div>
                      <div style={{ flex: 1, minWidth: 220 }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#88133a' }}>Permanently delete this user</div>
                        <div style={{ fontSize: 13, color: '#7a2540', lineHeight: 1.6, marginTop: 4 }}>
                          Deleting <strong>@{item.username || 'this user'}</strong> will remove their account and may cascade to related records (orders, posts, comments, logs, etc). This action cannot be undone.
                        </div>
                      </div>
                      <Button variant="danger" onClick={() => setShowDelete(true)}>Delete User</Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            )
          )}

          <div style={{ marginTop: 28, display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', padding: 18, background: '#fff', borderRadius: 14, border: '1px solid var(--nest-border-light)', boxShadow: 'var(--nest-shadow-sm)' }}>
            <div style={{ color: 'var(--nest-muted)', fontSize: 13, fontWeight: 600 }}>
              {isNew ? 'Password is optional when creating a new user.' : 'Remember to save before navigating away.'}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link to="/r/users" className="nest-btn nest-btn-ghost"><i className="fas fa-times" /> Cancel</Link>
              {!isNew && <Button variant="danger" onClick={() => setShowDelete(true)}>Delete</Button>}
              <Button variant="primary" onClick={save} loading={saving}>
                {isNew ? 'Create User' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Modal open={showDelete} onClose={() => setShowDelete(false)} size="md">
        <div style={{ textAlign: 'center', padding: 6 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%', margin: '0 auto 14px',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--nest-danger)', color: '#fff', fontSize: 28,
            boxShadow: '0 8px 28px rgba(247,75,129,0.45)',
          }}>
            <i className="fas fa-exclamation-triangle" />
          </div>
          <h3 style={{ fontSize: 20, margin: '0 0 8px' }}>Delete this user?</h3>
          <p style={{ margin: 0, color: 'var(--nest-muted)', lineHeight: 1.6 }}>
            You are about to permanently delete <strong style={{ color: '#88133a' }}>@{item.username || 'user'}</strong>.
            All related data may be removed as well. Type the username below to confirm.
          </p>
        </div>
        <DeleteConfirmBody username={item.username || ''} onConfirm={removeUser} onCancel={() => setShowDelete(false)} />
      </Modal>
    </Shell>
  )
}

function DeleteConfirmBody({ username, onConfirm, onCancel }) {
  const [typed, setTyped] = useState('')
  const match = typed.trim() === username.trim()
  return (
    <div style={{ marginTop: 20 }}>
      <Input label='Type the username to confirm deletion' value={typed} icon="fa-exclamation-circle" error={typed && !match ? 'Does not match the username.' : ''} onChange={(e) => setTyped(e.target.value)} placeholder={username} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
        <button type="button" className="nest-btn nest-btn-ghost" onClick={onCancel}>Cancel</button>
        <button
          type="button"
          className="nest-btn nest-btn-danger"
          disabled={!match}
          onClick={onConfirm}
        >
          <i className="fas fa-check-double" style={{ marginRight: 6 }} /> Yes, permanently delete
        </button>
      </div>
    </div>
  )
}
