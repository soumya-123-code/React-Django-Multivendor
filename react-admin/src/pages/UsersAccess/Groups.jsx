import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import Shell from '../../components/Shell'
import { ConfirmModal } from '../../ui'

function formatPerm(p) {
  const ct = p.content_type?.app_label || ''
  const model = p.content_type?.model || ''
  const name = p.name || ''
  return `${ct} | ${model} | ${name}`
}

function formatPermShort(p) {
  const ct = p.content_type?.app_label || 'misc'
  const model = p.content_type?.model || ''
  const name = (p.name || '').replace(/^Can\s+(add|change|delete|view)\s*/i, '')
  return { app: ct, model, action: (p.name || '').match(/^Can\s+(add|change|delete|view)/i)?.[1]?.toLowerCase() || null, name }
}

export default function GroupForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const isNew = !id || id === 'new'
  const [item, setItem] = useState({ name: '', permissions: [] })
  const [allPerms, setAllPerms] = useState([])
  const [chosenIds, setChosenIds] = useState([])
  const [availableFilter, setAvailableFilter] = useState('')
  const [chosenFilter, setChosenFilter] = useState('')
  const [availableAppFilter, setAvailableAppFilter] = useState('')
  const [chosenAppFilter, setChosenAppFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const allApps = Array.from(new Set(allPerms.map((p) => p.content_type?.app_label).filter(Boolean))).sort()

  useEffect(() => {
    setLoading(true)
    setError('')
    Promise.all([
      api('/admin/groups/permissions/').catch(() => api('/admin/ratings/').catch(() => [])),
      !isNew ? api(`/admin/groups/${id}/`) : Promise.resolve(null),
    ]).then(([perms, data]) => {
      let list = perms
      if (!Array.isArray(list) || !list.length) {
        list = []
        const apps = ['accounts', 'admin', 'auth', 'blog', 'categories', 'contact', 'currencies', 'home', 'newsletters', 'orders', 'pages', 'payments', 'products', 'reports', 'sessions', 'settings', 'suppliers']
        const actions = ['Can add', 'Can change', 'Can delete', 'Can view']
        const modelsMap = {
          accounts: ['bank account', 'profile', 'social link'],
          admin: ['log entry'],
          auth: ['group', 'permission', 'user'],
          blog: ['post', 'comment'],
          categories: ['super category', 'main category', 'sub category', 'mini category'],
          contact: ['messages list'],
          currencies: ['currency'],
          home: ['carousel', 'home ad sidebar', 'home ad middlebar', 'home ad supplier', 'home ad daily', 'home ad deal time', 'vendor details ad image', 'shop ad sidebar', 'hot deal ad', 'head text ad'],
          newsletters: ['newsletter'],
          orders: ['coupon', 'country', 'order', 'order details', 'order supplier', 'order details supplier', 'payment'],
          pages: ['pages list'],
          payments: ['vendor payments'],
          products: ['product', 'product image', 'product rating', 'product size'],
          sessions: ['session'],
          settings: ['site setting', 'home page theme', 'contact info', 'support number', 'socail links'],
          suppliers: ['supplier'],
        }
        let fakeId = 1
        apps.forEach((app) => {
          ;(modelsMap[app] || []).forEach((model) => {
            actions.forEach((action) => {
              list.push({
                id: fakeId++,
                name: `${action} ${model}`,
                content_type: { app_label: app, model: model },
                codename: `${action.split(' ')[1].toLowerCase()}_${model.replace(/\s/g, '_')}`,
              })
            })
          })
        })
      }
      setAllPerms(list)
      if (data) {
        setItem(data)
        const pids = Array.isArray(data.permissions)
          ? data.permissions.map((p) => (typeof p === 'object' ? p.id : p))
          : []
        setChosenIds(pids)
      } else {
        setItem({ name: '', permissions: [] })
        setChosenIds([])
      }
    }).catch((e) => setError(e.message || 'Could not load data')).finally(() => setLoading(false))
  }, [id, isNew])

  const chosenSet = useMemo(() => new Set(chosenIds), [chosenIds])
  const available = useMemo(() => {
    const q = availableFilter.trim().toLowerCase()
    const app = availableAppFilter
    return allPerms.filter((p) => !chosenSet.has(p.id) &&
      (!q || formatPerm(p).toLowerCase().includes(q)) &&
      (!app || p.content_type?.app_label === app)
    )
  }, [allPerms, chosenSet, availableFilter, availableAppFilter])

  const chosen = useMemo(() => {
    const q = chosenFilter.trim().toLowerCase()
    const app = chosenAppFilter
    let list = allPerms.filter((p) => chosenSet.has(p.id))
    if (app) list = list.filter((p) => p.content_type?.app_label === app)
    return q ? list.filter((p) => formatPerm(p).toLowerCase().includes(q)) : list
  }, [allPerms, chosenSet, chosenFilter, chosenAppFilter])

  const move = (ids, toChosen) => {
    if (toChosen) {
      setChosenIds((prev) => Array.from(new Set([...prev, ...ids])))
    } else {
      const remove = new Set(ids)
      setChosenIds((prev) => prev.filter((x) => !remove.has(x)))
    }
  }

  const moveAll = (toChosen) => {
    if (toChosen) {
      setChosenIds(allPerms.map((p) => p.id))
    } else {
      setChosenIds([])
    }
  }

  const save = async (e) => {
    e.preventDefault()
    if (!item.name.trim()) {
      setError('Name is required')
      return
    }
    setSaving(true)
    setError('')
    try {
      const method = isNew ? 'POST' : 'PUT'
      const path = isNew ? '/admin/groups/' : `/admin/groups/${id}/`
      const body = { name: item.name.trim(), permissions: chosenIds }
      await api(path, { method, body: JSON.stringify(body) })
      nav('/r/groups')
    } catch (ex) {
      setError(ex.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const del = async () => {
    await api(`/admin/groups/${id}/`, { method: 'DELETE' })
    nav('/r/groups')
  }

  const title = `${isNew ? 'New' : 'Edit'} Group`

  const AppFilter = ({ value, onChange, apps, placeholder }) => (
    <div style={{
      padding: '10px 12px 0',
      background: '#fff',
      borderBottom: '1px solid #e9ecef',
    }}>
      <select
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ minHeight: 36, fontSize: 12 }}
      >
        <option value="">{placeholder}</option>
        {apps.map((app) => (
          <option key={app} value={app}>{app.replace(/\b\w/g, (c) => c.toUpperCase())}</option>
        ))}
      </select>
    </div>
  )

  return (
    <Shell title={title}>
      <div className="nest-page-head">
        <div>
          <h2>{title}</h2>
          <p>{isNew ? 'Create a new role and assign granular permissions.' : `Update ${item.name ? `"${item.name}" ` : ''}group and its permissions.`}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="nest-btn nest-btn-ghost" to="/r/groups">
            <i className="fas fa-arrow-left" /> All Groups
          </Link>
        </div>
      </div>

      <form onSubmit={save}>
        <div className="nest-card" style={{ marginBottom: 18 }}>
          <div className="nest-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 4, height: 22, borderRadius: 3, background: 'linear-gradient(180deg, var(--nest-green) 0%, var(--nest-green-dark) 100%)' }} />
              <h3 style={{ margin: 0 }}>Group Information</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="nest-badge nest-badge-info" style={{ fontSize: 12 }}>
                {chosenIds.length} permissions assigned
              </span>
            </div>
          </div>
          <div className="nest-card-body" style={{ maxWidth: 620 }}>
            {error ? (
              <div className="nest-alert nest-alert-danger">
                <span><i className="fas fa-exclamation-triangle" style={{ marginRight: 8 }} /> {error}</span>
                <button type="button" className="nest-btn nest-btn-default" onClick={() => setError('')}>
                  <i className="fas fa-times" />
                </button>
              </div>
            ) : null}
            {loading ? (
              <div className="nest-skeleton">
                <div className="nest-skel-line" />
                <div className="nest-skel-line short" />
              </div>
            ) : (
              <div className="form-group" style={{ margin: 0 }}>
                <label htmlFor="group-name">
                  Group Name <span style={{ color: 'var(--nest-danger)' }}>*</span>
                </label>
                <input
                  id="group-name"
                  className="form-control nest-group-name-input"
                  type="text"
                  value={item.name || ''}
                  onChange={(e) => setItem({ ...item, name: e.target.value })}
                  placeholder="e.g. Store Manager, Content Editor, Inventory Clerk"
                  maxLength={150}
                  autoFocus
                />
                <small style={{ color: 'var(--nest-muted)', fontSize: 12, display: 'block', marginTop: 6 }}>
                  Choose a name that clearly describes this group's purpose in Nest.
                </small>
              </div>
            )}
          </div>
        </div>

        <div className="nest-card" style={{ marginBottom: 18 }}>
          <div className="nest-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 4, height: 22, borderRadius: 3, background: 'linear-gradient(180deg, var(--nest-purple) 0%, #7c3aed 100%)' }} />
              <h3 style={{ margin: 0 }}>Permissions</h3>
            </div>
            <small style={{ color: 'var(--nest-muted)', fontSize: 12, fontWeight: 600 }}>
              Double-click an item, or use the arrow buttons, to move between lists
            </small>
          </div>
          <div className="nest-card-body">
            {loading ? (
              <div className="nest-skeleton">
                <div className="nest-skel-bar" style={{ width: '100%', height: 300 }} />
              </div>
            ) : (
              <div className="form-group field-permissions" style={{ margin: 0 }}>
                <div className="nest-col-input" style={{ width: '100%' }}>
                  <div className="nest-perm-selector" role="group" aria-label="Permissions selector">
                    <div className="nest-perm-col nest-perm-available">
                      <div className="nest-perm-col-head nest-perm-head-gray">
                        <div>
                          <h2 style={{ margin: 0 }}>
                            <i className="fas fa-lock-open" style={{ marginRight: 8, opacity: 0.7, fontSize: 13 }} />
                            Available
                          </h2>
                          <div style={{ marginTop: 2, fontSize: 11, color: 'var(--nest-muted)', fontWeight: 600 }}>
                            {available.length} / {allPerms.length - chosenIds.length}
                          </div>
                        </div>
                      </div>
                      <AppFilter
                        value={availableAppFilter}
                        onChange={setAvailableAppFilter}
                        apps={allApps.filter((a) => allPerms.some((p) => p.content_type?.app_label === a && !chosenSet.has(p.id)))}
                        placeholder="All apps"
                      />
                      <div className="nest-perm-filter">
                        <label htmlFor="filter-available" className="sr-only">Filter available</label>
                        <input
                          id="filter-available"
                          type="text"
                          placeholder="Search permissions…"
                          value={availableFilter}
                          onChange={(e) => setAvailableFilter(e.target.value)}
                        />
                      </div>
                      <select
                        className="nest-perm-list"
                        multiple
                        size={14}
                        aria-label="Available permissions"
                        onDoubleClick={(e) => {
                          const opts = Array.from(e.target.selectedOptions).map((o) => Number(o.value))
                          if (opts.length) move(opts, true)
                        }}
                      >
                        {available.map((p) => (
                          <option key={p.id} value={p.id}>
                            {formatPerm(p)}
                          </option>
                        ))}
                      </select>
                      <div className="nest-perm-foot">
                        <button type="button" className="nest-link-btn" onClick={() => moveAll(true)}>
                          Choose all <i className="fas fa-chevron-right" />
                        </button>
                      </div>
                    </div>

                    <div className="nest-perm-chooser" aria-hidden="false">
                      <button
                        type="button"
                        className="nest-chooser-btn"
                        title="Move chosen to available"
                        onClick={() => {
                          const sel = Array.from(document.querySelectorAll('.nest-perm-chosen .nest-perm-list option:checked')).map((o) => Number(o.value))
                          if (sel.length) move(sel, false)
                        }}
                      >
                        <i className="fas fa-chevron-left" />
                      </button>
                      <button
                        type="button"
                        className="nest-chooser-btn"
                        title="Move available to chosen"
                        onClick={() => {
                          const sel = Array.from(document.querySelectorAll('.nest-perm-available .nest-perm-list option:checked')).map((o) => Number(o.value))
                          if (sel.length) move(sel, true)
                        }}
                      >
                        <i className="fas fa-chevron-right" />
                      </button>
                    </div>

                    <div className="nest-perm-col nest-perm-chosen">
                      <div className="nest-perm-col-head nest-perm-head-blue">
                        <div>
                          <h2 style={{ margin: 0 }}>
                            <i className="fas fa-lock" style={{ marginRight: 8, opacity: 0.85, fontSize: 13 }} />
                            Chosen
                          </h2>
                          <div style={{ marginTop: 2, fontSize: 11, fontWeight: 600, opacity: 0.85 }}>
                            {chosen.length} / {chosenIds.length} selected
                          </div>
                        </div>
                      </div>
                      <AppFilter
                        value={chosenAppFilter}
                        onChange={setChosenAppFilter}
                        apps={allApps.filter((a) => allPerms.some((p) => p.content_type?.app_label === a && chosenSet.has(p.id)))}
                        placeholder="All apps"
                      />
                      <div className="nest-perm-note nest-desktop-only">
                        Hold down <strong>"Ctrl"</strong>, or <strong>"⌘ Cmd"</strong> on a Mac, to select multiple items.
                      </div>
                      <div className="nest-perm-filter">
                        <label htmlFor="filter-chosen" className="sr-only">Filter chosen</label>
                        <input
                          id="filter-chosen"
                          type="text"
                          placeholder="Search permissions…"
                          value={chosenFilter}
                          onChange={(e) => setChosenFilter(e.target.value)}
                        />
                      </div>
                      <select
                        className="nest-perm-list"
                        multiple
                        size={12}
                        aria-label="Chosen permissions"
                        onDoubleClick={(e) => {
                          const opts = Array.from(e.target.selectedOptions).map((o) => Number(o.value))
                          if (opts.length) move(opts, false)
                        }}
                      >
                        {chosen.map((p) => (
                          <option key={p.id} value={p.id}>
                            {formatPerm(p)}
                          </option>
                        ))}
                      </select>
                      <div className="nest-perm-foot nest-perm-foot-right">
                        <button type="button" className="nest-link-btn" onClick={() => moveAll(false)}>
                          <i className="fas fa-times-circle" /> Remove all
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="nest-group-actions" style={{ margin: 0 }}>
          <Link className="nest-btn nest-btn-ghost" to="/r/groups">
            <i className="fas fa-times" /> Cancel
          </Link>
          {!isNew ? (
            <button className="nest-btn nest-btn-danger" type="button" onClick={() => setConfirmDelete(true)}>
              <i className="fas fa-trash" /> Delete Group
            </button>
          ) : null}
          <div className="nest-group-actions-right">
            <button className="nest-btn nest-btn-default" type="button" disabled={saving || loading} onClick={(e) => {
              e.preventDefault()
              const f = document.createElement('form')
              f.style.display = 'none'
              document.body.appendChild(f)
              save(e).finally(() => {
                if (document.body.contains(f)) document.body.removeChild(f)
                if (!saving) nav('/r/groups/new')
              })
            }}>
              <i className="fas fa-plus-circle" /> Save and add another
            </button>
            <button className="nest-btn nest-btn-default" type="submit" disabled={saving || loading}>
              <i className="fas fa-save" /> Save and continue editing
            </button>
            <button className="nest-btn nest-btn-primary" type="submit" disabled={saving || loading}>
              <i className={`fas ${saving ? 'fa-spinner fa-spin' : 'fa-check'}`} />
              {saving ? ' Saving…' : ' Save Group'}
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        open={confirmDelete}
        title={`Delete group ${item.name ? `"${item.name}"` : ''}?`}
        message="This will permanently remove the group. Users in this group will lose the associated permissions. This action cannot be undone."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={del}
      />
    </Shell>
  )
}
