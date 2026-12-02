import { useEffect, useState } from 'react';
import { listShops } from '../services/api';
import { CATEGORIES } from '../services/supabase';
import ShopCard from '../components/ShopCard';
export default function Home() {
  const [shops, setShops] = useState([]); const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [err, setErr] = useState('');
  useEffect(() => { listShops().then(setShops).catch((e) => setErr(e.message)); }, []);
  const shown = shops.filter((s) => (cat === 'All' || s.category === cat) && (s.name + (s.description || '')).toLowerCase().includes(q.toLowerCase()));
  return (<>
    <section className="hero">
      <h1>Made by women.<br />Found here.</h1>
      <p>Discover independent shops run by women entrepreneurs — one beautiful page at a time.</p>
      <input className="search" placeholder="Search shops…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">{['All', ...CATEGORIES].map((c) => <button key={c} className={`chip ${c === cat ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>)}</div>
    </section>
    {err && <p className="err">{err}</p>}
    <section className="grid">{shown.map((s, i) => <ShopCard key={s.id} shop={s} i={i} />)}</section>
    {!err && !shown.length && <p className="muted" style={{ textAlign: 'center' }}>No shops found yet.</p>}
  </>);
}
