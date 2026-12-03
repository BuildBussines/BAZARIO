import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductBundle, submitFeedback, deleteComment, imagesOf } from '../services/api';
import { ADMIN_EMAIL } from '../services/settings';
import Carousel from '../components/Carousel';
import Reviews from '../components/Reviews';
import Price from '../components/Price';
import Stars from '../components/Stars';
export default function Product({ session }) {
  const { id } = useParams(); const [d, setD] = useState(null); const [err, setErr] = useState('');
  const load = () => getProductBundle(id).then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [id]);
  if (err) return <p className="err">{err}</p>;
  if (!d) return null;
  const { product: p, shop, avg, count, comments } = d;
  const admin = session?.user.email === ADMIN_EMAIL; const owner = session?.user.id === shop.owner_id;
  const digits = (shop.contact_phone || '').replace(/\D/g, '');
  return (<>
    <Link className="link" to={`/shop/${shop.id}`}>← {shop.name}</Link>
    <section className="pdetail enter">
      <div className="imgwrap"><Carousel images={imagesOf(p)} />{p.discount_percent > 0 && <span className="tag">-{p.discount_percent}% OFF</span>}</div>
      <div>
        <h1>{p.title}</h1>
        <p className="price-big"><Price p={p} /></p>
        <div className="row" style={{ justifyContent: 'flex-start', gap: '.6rem' }}><Stars value={avg} /><small>{count ? `${avg.toFixed(1)} · ${count} ratings` : 'No ratings yet'}</small></div>
        <p className="lead">{p.description}</p>
        {p.features?.length > 0 && <><h3>Features</h3><ul className="features">{p.features.map((f, k) => <li key={k}>{f}</li>)}</ul></>}
        {digits && <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hi, I’m interested in ${p.title}`)}`}>Order / ask on WhatsApp</a>}
      </div>
    </section>
    <Reviews owner={owner} admin={admin} comments={comments} onSend={(fb) => submitFeedback(shop.id, fb, p.id)} onDone={load} onDelete={async (cid) => { await deleteComment(cid); load(); }} />
  </>);
}
