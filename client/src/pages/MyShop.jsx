import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { myShop, createShop } from '../services/api';
import { CATEGORIES } from '../services/supabase';
import Map from '../components/Map';
export default function MyShop({ session }) {
  const [shop, setShop] = useState(undefined); const [f, setF] = useState({ name: '', description: '', category: 'Bakery' }); const [pos, setPos] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { myShop(session.user.id).then(setShop); }, []);
  if (shop === undefined) return null;
  if (shop) return <Navigate to={`/shop/${shop.id}`} />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    if (!pos) return setErr('Click the map to pin your location.');
    const { data, error } = await createShop({ ...f, latitude: pos.lat, longitude: pos.lng, owner_id: session.user.id, owner_name: session.user.user_metadata?.full_name });
    if (error) setErr(error.message); else setShop(data);
  };
  return (
    <form onSubmit={submit} className="form">
      <h2>Create your shop</h2>
      <input placeholder="Shop name" required value={f.name} onChange={set('name')} />
      <textarea placeholder="Tell buyers about your business" required value={f.description} onChange={set('description')} />
      <select value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      <p className="muted">Pin your location</p>
      <Map onPick={setPos} />
      {err && <p className="err">{err}</p>}
      <button className="btn">Launch shop</button>
    </form>
  );
}
