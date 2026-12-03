import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Tilt from './Tilt';
import FavButton from './FavButton';
import Stars from './Stars';
import { imagesOf, finalPrice } from '../services/api';
// Shows 3 products at a time; if more exist, slides one step every few seconds.
function Strip({ products }) {
  const n = products.length; const [i, setI] = useState(0); const [slide, setSlide] = useState(false);
  useEffect(() => { if (n < 4) return; const t = setInterval(() => setSlide(true), 3200); return () => clearInterval(t); }, [n]);
  useEffect(() => { if (!slide) return; const t = setTimeout(() => { setI((x) => (x + 1) % n); setSlide(false); }, 600); return () => clearTimeout(t); }, [slide, n]);
  if (!n) return <p className="muted" style={{ fontSize: '.8rem' }}>No products yet</p>;
  const items = n < 4 ? products : [0, 1, 2, 3].map((k) => products[(i + k) % n]);
  return (
    <div className="strip"><div className={`strip-track ${slide ? 'slide' : ''}`}>
      {items.map((p) => { const img = imagesOf(p)[0]; return (
        <div className="strip-item" key={p.id}>
          <div className="thumb">{img ? <img src={img} alt="" loading="lazy" /> : <span>{p.title[0]}</span>}</div>
          <small>{p.title}</small><small className="price">Rs {finalPrice(p).toLocaleString()}{p.discount_percent > 0 && ` · -${p.discount_percent}%`}</small>
        </div>); })}
    </div></div>
  );
}
export default function ShopCard({ shop, i }) {
  return (
    <Link to={`/shop/${shop.id}`} className="enter" style={{ animationDelay: `${i * 60}ms` }}>
      <Tilt className="card">
        <FavButton shopId={shop.id} />
        <span className="chip">{shop.category}{shop.country ? ` · ${shop.country}` : ''}</span>
        <h3>{shop.name}</h3>
        <p>{shop.description?.slice(0, 80)}</p>
        <Strip products={shop.products || []} />
        <div className="row"><Stars value={shop.avg} size={16} /><small>{shop.count ? `${shop.avg.toFixed(1)} (${shop.count})` : 'New'}</small></div>
      </Tilt>
    </Link>
  );
}
