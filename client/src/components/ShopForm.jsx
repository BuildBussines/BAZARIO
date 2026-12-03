import { useState } from 'react';
import { COUNTRIES } from '../services/country';
import { CATEGORIES } from '../services/supabase';
const KEYS = ['name', 'description', 'category', 'address', 'contact_phone', 'contact_email', 'country'];
export default function ShopForm({ initial = {}, title, intro, label, onSubmit, onCancel }) {
  const [f, setF] = useState(Object.fromEntries(KEYS.map((k) => [k, initial[k] ?? (k === 'category' ? 'Bakery' : '')])));
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); const r = await onSubmit(f); if (r?.error) setErr(r.error.message); };
  return (
    <form onSubmit={submit} className="form">
      {title && <h2>{title}</h2>}{intro && <p className="muted">{intro}</p>}
      <input placeholder="Shop name" required value={f.name} onChange={set('name')} />
      <textarea placeholder="Tell buyers about your business" required value={f.description} onChange={set('description')} />
      <select value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      <textarea placeholder="Address & location (street, area, city)" required value={f.address} onChange={set('address')} />
      <select required value={f.country} onChange={set('country')}><option value="" disabled>Select country *</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select>
      <input type="tel" placeholder="Contact phone / WhatsApp (with country code)" required value={f.contact_phone} onChange={set('contact_phone')} />
      <input type="email" placeholder="Contact email" required value={f.contact_email} onChange={set('contact_email')} />
      {err && <p className="err">{err}</p>}
      <button className="btn">{label}</button>
      {onCancel && <button type="button" className="link" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
