import { useEffect, useState } from 'react';
import { useCountry } from '../services/country';
import { listShops } from '../services/api';
import { CATEGORIES } from '../services/supabase';
import { useText } from '../services/settings';
import ShopCard from '../components/ShopCard';
export default function Home() {
  const t = useText(); const { country, setCountry } = useCountry();
  const [shops, setShops] = useState([]); const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [err, setErr] = useState('');
  useEffect(() => { listShops().then(setShops).catch((e) => setErr(e.message)); }, []);
  const shown = shops.filter((s) => (country === 'All' || s.country === country) && (cat === 'All' || s.category === cat) && (s.name + (s.description || '')).toLowerCase().includes(q.toLowerCase()));
  return (<>
    <section className="hero">
      <h1 className="brand">{t('heroBrand')}</h1>
      <h2 className="tagline">{t('heroTitle')}</h2>
      <p>{t('heroSub')}</p>
      <input className="search" placeholder={t('searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">{['All', ...CATEGORIES].map((c) => <button key={c} className={`chip ${c === cat ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>)}</div>
    {country !== 'All' && <p className="muted">Showing shops in {country} · <button className="link" onClick={() => setCountry('All')}>show all countries</button></p>}
    </section>
    {err && <p className="err">{err}</p>}
    <section className="grid shops">{shown.map((s, i) => <ShopCard key={s.id} shop={s} i={i} />)}</section>
    {!err && !shown.length && <p className="muted" style={{ textAlign: 'center' }}>No shops found yet.</p>}
  </>);
}
