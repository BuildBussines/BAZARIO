import { useState } from 'react';
import { saveProduct, imagesOf } from '../services/api';
export default function ProductForm({ shopId, uid, product, onDone, onCancel }) {
  const [f, setF] = useState({ title: product?.title || '', description: product?.description || '', price: product?.price ?? '', discount_percent: product?.discount_percent ?? '', features: (product?.features || []).join('\n') });
  const [keep, setKeep] = useState(imagesOf(product)); const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); const form = e.target; setBusy(true); setErr('');
    try {
      await saveProduct(shopId, uid, { id: product?.id, ...f, price: parseFloat(f.price), keep, files });
      if (!product) { setF({ title: '', description: '', price: '', discount_percent: '', features: '' }); setFiles([]); form.reset(); }
      onDone();
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <form id="pform" onSubmit={submit} className="form">
      <h3>{product ? 'Edit product' : 'Add a product'}</h3>
      <input placeholder="Title" required value={f.title} onChange={set('title')} />
      <textarea placeholder="Description" value={f.description} onChange={set('description')} />
      <textarea placeholder="Features — one per line (e.g. Handmade, Eggless, 1 kg)" value={f.features} onChange={set('features')} />
      <input type="number" min="0" step="0.01" placeholder="Price (Rs)" required value={f.price} onChange={set('price')} />
      <input type="number" min="0" max="99" placeholder="Discount % (optional, e.g. 20)" value={f.discount_percent} onChange={set('discount_percent')} />
      {keep.length > 0 && <div className="thumbs">{keep.map((src) => <div key={src}><img src={src} alt="" /><button type="button" onClick={() => setKeep(keep.filter((x) => x !== src))} aria-label="Remove photo">✕</button></div>)}</div>}
      <label className="muted">{product ? 'Add more pictures' : 'Pictures (you can choose several)'}<input type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files])} /></label>
      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : product ? 'Save product' : 'Add product'}</button>
      {product && <button type="button" className="link" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
