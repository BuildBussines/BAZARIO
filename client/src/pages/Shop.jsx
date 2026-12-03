import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getShopBundle, submitFeedback, deleteProduct, deleteShop, deleteComment } from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductForm from '../components/ProductForm';
import { ADMIN_EMAIL } from '../services/settings';
import Stars from '../components/Stars';
export default function Shop({ session }) {
  const { id } = useParams(); const nav = useNavigate(); const [d, setD] = useState(null); const [err, setErr] = useState('');
  const [fb, setFb] = useState({ stars: 0, name: '', body: '' });
  const load = () => getShopBundle(id).then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [id]);
  if (err) return <p className="err">{err}</p>;
  if (!d) return null;
  const { shop, products, avg, count, comments } = d; const admin = session?.user.email === ADMIN_EMAIL; const owner = session?.user.id === shop.owner_id; const manage = owner || admin;
  const send = async (e) => { e.preventDefault(); await submitFeedback(id, fb); setFb({ stars: 0, name: '', body: '' }); load(); };
  return (<>
    <section className="enter">
      <span className="chip">{shop.category}</span><h1>{shop.name}</h1>
      <p className="lead">{shop.description}</p>
      {admin && <button className="link" onClick={async () => { if (confirm('Delete this whole shop?')) { await deleteShop(id); nav('/'); } }}>Delete shop (admin)</button>}
      <div className="row" style={{ justifyContent: 'flex-start', gap: '.6rem' }}><Stars value={avg} /><small>{count ? `${avg.toFixed(1)} · ${count} ratings` : 'No ratings yet'}</small></div>
    </section>
    <h2>Products</h2>
    <section className="grid">{products.map((p, i) => <ProductCard key={p.id} p={p} i={i} onDelete={manage ? async (pid) => { await deleteProduct(pid); load(); } : null} />)}</section>
    {!products.length && <p className="muted">No products yet.</p>}
    {manage && <ProductForm shopId={id} uid={session.user.id} onDone={load} />}
    <h2>Find us</h2>
    <div className="card" style={{ maxWidth: 560 }}>
      <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{shop.address || 'Address not provided.'}</p>
      {shop.address && <p style={{ margin: '.8rem 0 0' }}><a className="link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`}>Open in Google Maps ↗</a></p>}
    </div>
    <h2>Reviews</h2>
    <form onSubmit={send} className="form">
      <Stars value={fb.stars} onChange={(n) => setFb({ ...fb, stars: n })} size={28} />
      <input placeholder="Your name (optional)" value={fb.name} onChange={(e) => setFb({ ...fb, name: e.target.value })} />
      <textarea placeholder="Share your experience" value={fb.body} onChange={(e) => setFb({ ...fb, body: e.target.value })} />
      <button className="btn" disabled={!fb.stars && !fb.body}>Submit feedback</button>
    </form>
    <ul className="comments">{comments.map((c) => <li key={c.id}><strong>{c.author_name}</strong><small> · {new Date(c.created_at).toLocaleDateString()}</small><p>{c.body}</p>{admin && <button className="link" onClick={async () => { await deleteComment(c.id); load(); }}>Delete comment</button>}</li>)}</ul>
  </>);
}
