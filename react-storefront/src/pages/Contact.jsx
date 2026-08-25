import { useState } from 'react'
import { storeApi } from '../api'
import { useStore } from '../context/StoreContext'

export default function Contact() {
  const { boot, notify } = useStore()
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  return (
    <main className="container mt-50 mb-50">
      <h1>Contact</h1>
      <p>{boot?.contact?.full_address} {boot?.contact?.phone} {boot?.contact?.email}</p>
      <form onSubmit={async (e) => { e.preventDefault(); try { const d = await storeApi.contact(form); notify(d.detail, 'success') } catch (err) { notify(err.message, 'danger') } }}>
        {['name','email','phone','subject'].map((k) => <input key={k} className="form-control mb-10" placeholder={k} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />)}
        <textarea className="form-control mb-10" onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <button className="btn">Send Message</button>
      </form>
    </main>
  )
}
