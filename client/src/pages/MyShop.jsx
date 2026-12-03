import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useText } from '../services/settings';
import { myShop, createShop } from '../services/api';
import { CATEGORIES } from '../services/supabase';
export default function MyShop({ session }) {
  const t = useText();
  const [shop, setShop] = useState(undefined); const [f, setF] = useState({ name: '', description: '', category: 'Bakery', address: '' }); const [err, setErr] = useState('');
  useEffect(() => { myShop(session.user.id).then(setShop); }, []);
  if (shop === undefined) return null;
  if (shop) return <Navigate to={`/shop/${shop.id}`} />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const { data, error } = await createShop({ ...f, owner_id: session.user.id, owner_name: session.user.user_metadata?.full_name });
    if (error) setErr(error.message); else setShop(data);
  };
  return (
    <form onSubmit={submit} className="form">
      <h2>{t('createShopTitle')}</h2>
      <p className="muted">{t('createShopIntro')}</p>
      <input placeholder="Shop name" required value={f.name} onChange={set('name')} />
      <textarea placeholder="Tell buyers about your business" required value={f.description} onChange={set('description')} />
      <select value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      <textarea placeholder="Address & location (street, area, city) — so buyers can find you" required value={f.address} onChange={set('address')} />
      {err && <p className="err">{err}</p>}
      <button className="btn">Launch shop</button>
    </form>
  );
}
