import { useState } from 'react';
import { addProduct } from '../services/api';
export default function ProductForm({ shopId, uid, onDone }) {
  const empty = { title: '', description: '', price: '', file: null };
  const [f, setF] = useState(empty); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'file' ? e.target.files[0] : e.target.value });
  const submit = async (e) => {
    e.preventDefault(); const form = e.target; setBusy(true); setErr('');
    try { await addProduct(shopId, uid, { ...f, price: parseFloat(f.price) }); setF(empty); form.reset(); onDone(); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="form">
      <h3>Add a product</h3>
      <input placeholder="Title" required value={f.title} onChange={set('title')} />
      <textarea placeholder="Description" value={f.description} onChange={set('description')} />
      <input type="number" min="0" step="0.01" placeholder="Price (Rs)" required value={f.price} onChange={set('price')} />
      <input type="file" accept="image/*" onChange={set('file')} />
      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Uploading…' : 'Add product'}</button>
    </form>
  );
}
