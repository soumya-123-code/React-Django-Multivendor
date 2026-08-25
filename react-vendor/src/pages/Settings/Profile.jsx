import { useEffect, useState } from 'react'
import VendorLayout from '../../layout/VendorLayout'
import { api, getToken, apiBase } from '../../services/api'
import { toast } from '../../components/ui/Toast'
import FormSection from '../../components/forms/FormSection'
import FormField from '../../components/forms/FormField'
import ImageUpload from '../../components/forms/ImageUpload'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Avatar from '../../components/ui/Avatar'

const PROFILE_FIELDS = [
  { name: 'username', label: 'Username', icon: 'fa-user', required: true },
  { name: 'email', label: 'Email', type: 'email', icon: 'fa-envelope', required: true },
  { name: 'first_name', label: 'First Name', icon: 'fa-id-card' },
  { name: 'last_name', label: 'Last Name', icon: 'fa-id-card' },
  { name: 'phone', label: 'Phone Number', type: 'tel', icon: 'fa-phone' },
]

const SHOP_FIELDS = [
  { name: 'shop_name', label: 'Shop / Store Name', icon: 'fa-store', required: true },
  { name: 'shop_description', label: 'Shop Description', type: 'textarea', rows: 3 },
  { name: 'address', label: 'Business Address', icon: 'fa-location-dot' },
  { name: 'website', label: 'Website', type: 'url', icon: 'fa-globe' },
]

const SOCIAL_FIELDS = [
  { name: 'facebook', label: 'Facebook URL', type: 'url', icon: 'fa-facebook' },
  { name: 'twitter', label: 'Twitter / X URL', type: 'url', icon: 'fa-twitter' },
  { name: 'instagram', label: 'Instagram URL', type: 'url', icon: 'fa-instagram' },
  { name: 'pinterest', label: 'Pinterest URL', type: 'url', icon: 'fa-pinterest' },
]

export default function Profile() {
  const [profile, setProfile] = useState({})
  const [social, setSocial] = useState({})
  const [profilePic, setProfilePic] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api('/vendor/me/').catch(() => ({})),
      api('/vendor/social/').catch(() => ({})),
    ]).then(([p, s]) => {
      setProfile(p || {})
      setSocial(s || {})
    }).finally(() => setLoading(false))
  }, [])

  const setProfileField = (k, v) => setProfile((f) => ({ ...f, [k]: v }))
  const setSocialField = (k, v) => setSocial((f) => ({ ...f, [k]: v }))

  const saveAll = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(profile).forEach(([k, v]) => {
        if (v !== '' && v != null && k !== 'image' && k !== 'profile_picture' && k !== 'profile_pic') {
          fd.append(k, String(v))
        }
      })
      if (profilePic) fd.append('image', profilePic)
      const meRes = await fetch(`${apiBase}/vendor/me/`, {
        method: 'PUT',
        headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
        body: fd,
      })
      if (!meRes.ok) {
        const txt = await meRes.text()
        throw new Error(txt || 'Failed to save profile')
      }
      const meData = await meRes.json().catch(() => ({}))
      if (meData) setProfile((p) => ({ ...p, ...meData }))
      await api('/vendor/social/', { method: 'PUT', body: JSON.stringify(social) }).catch(() => {})
      toast('Profile saved successfully', 'success')
    } catch (err) {
      toast(err.message || 'Saved with some warnings', 'warning')
    } finally {
      setSaving(false)
    }
  }

  const name = profile.first_name && profile.last_name
    ? `${profile.first_name} ${profile.last_name}`
    : (profile.username || profile.shop_name || 'Vendor')

  return (
    <VendorLayout title="Profile">
      <div className="nest-page-head">
        <div>
          <h2>Vendor Profile</h2>
          <p>Manage your account, shop, and social settings</p>
        </div>
      </div>

      {loading ? <p>Loading...</p> : (
        <form onSubmit={saveAll}>
          <div className="nest-dash-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)' }}>
            <Card>
              <Card.Head title="Profile Picture" tone="green" />
              <Card.Body style={{ textAlign: 'center' }}>
                <div style={{ marginBottom: 18 }}>
                  <Avatar
                    src={profilePic ? (profilePic instanceof File ? URL.createObjectURL(profilePic) : profilePic) : (profile.image_url || profile.image || profile.profile_picture)}
                    name={name}
                    size={110}
                    style={{ width: 110, height: 110, fontSize: 44, margin: '0 auto', borderRadius: '50%', display: 'flex' }}
                  />
                </div>
                <ImageUpload
                  label=""
                  value={profilePic ? profilePic : (profile.image_url || profile.image || profile.profile_picture)}
                  onChange={setProfilePic}
                  placeholder="Upload photo"
                  hint="JPG or PNG, square photo recommended"
                />
                <div style={{ marginTop: 18 }}>
                  <h3 style={{ margin: 0, fontWeight: 800, color: 'var(--nest-heading)' }}>{name}</h3>
                  <p style={{ margin: '4px 0 0', color: 'var(--nest-muted)', fontSize: 13 }}>{profile.email || ''}</p>
                  {profile.shop_name ? (
                    <p style={{ margin: '4px 0 0', fontSize: 12, fontWeight: 700, color: 'var(--nest-green)' }}>
                      <i className="fas fa-store" style={{ marginRight: 4 }} /> {profile.shop_name}
                    </p>
                  ) : null}
                </div>
              </Card.Body>
            </Card>

            <div>
              <FormSection
                title="Account Information"
                description="Personal account details"
                accentTone="blue"
                columns={2}
              >
                {PROFILE_FIELDS.map((f) => (
                  <FormField
                    key={f.name}
                    field={f}
                    value={profile[f.name] || ''}
                    onChange={setProfileField}
                  />
                ))}
              </FormSection>

              <FormSection
                title="Shop Information"
                description="Your storefront details visible to customers"
                accentTone="green"
                columns={2}
              >
                {SHOP_FIELDS.map((f) => (
                  <FormField
                    key={f.name}
                    field={f}
                    value={profile[f.name] || ''}
                    onChange={setProfileField}
                  />
                ))}
              </FormSection>

              <FormSection
                title="Social Links"
                description="Connect your social media accounts"
                accentTone="purple"
                columns={2}
                footer={
                  <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                    <Button type="submit" variant="primary" icon="fa-save" loading={saving}>Save All Changes</Button>
                  </div>
                }
              >
                {SOCIAL_FIELDS.map((f) => (
                  <FormField
                    key={f.name}
                    field={f}
                    value={social[f.name] || ''}
                    onChange={setSocialField}
                  />
                ))}
              </FormSection>
            </div>
          </div>
        </form>
      )}
    </VendorLayout>
  )
}
