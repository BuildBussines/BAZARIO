import { useEffect, useState } from 'react';
import { listShops } from '../services/api';
import { useFavorites } from '../services/favorites';
import ShopCard from '../components/ShopCard';
export default function Favorites() {
  const { ids } = useFavorites(); const [shops, setShops] = useState(null);
  useEffect(() => { listShops().then(setShops).catch(() => setShops([])); }, []);
  const mine = (shops || []).filter((s) => ids.has(s.id));
  return (<>
    <h1 style={{ fontSize: '2rem' }}>My favourites</h1>
    <p className="muted">Your private list. Only you can see it.</p>
    <section className="grid shops">{mine.map((s, i) => <ShopCard key={s.id} shop={s} i={i} />)}</section>
    {shops && !mine.length && <p className="muted">No favourites yet. Tap ♡ on any shop to save it here.</p>}
  </>);
}
