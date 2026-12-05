import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getShopBundle, submitFeedback, deleteProduct, deleteShop, deleteComment, updateShop } from '../services/api';
import { ADMIN_EMAIL } from '../services/settings';
import ProductCard from '../components/ProductCard';
import ProductForm from '../components/ProductForm';
import ShopForm from '../components/ShopForm';
import Reviews from '../components/Reviews';
import FavButton from '../components/FavButton';
import Stars from '../components/Stars';
export default function Shop({ session }) {
  const { id } = useParams(); const nav = useNavigate(); const [d, setD] = useState(null); const [err, setErr] = useState('');
  const [editing, setEditing] = useState(null); const [editShop, setEditShop] = useState(false);
  const load = () => getShopBundle(id).then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [id]);
  if (err) return <p className="err">{err}</p>;
  if (!d) return null;
  const { shop, products, avg, count, comments } = d;
  const admin = session?.user.email === ADMIN_EMAIL; const owner = session?.user.id === shop.owner_id; const manage = owner || admin;
  const digits = (shop.contact_phone || '').replace(/\D/g, '');
  return (<>
    <section className="enter">
      <span className="chip">{shop.category}{shop.country ? ` · ${shop.country}` : ''}</span><span className="favwrap"><FavButton shopId={id} /></span><h1>{shop.name}</h1>
      <p className="lead">{shop.description}</p>
      <div className="row" style={{ justifyContent: 'flex-start', gap: '.6rem' }}><Stars value={avg} /><small>{count ? `${avg.toFixed(1)} · ${count} ratings` : 'No ratings yet'}</small></div>
      {manage && <p><button className="link" onClick={() => setEditShop(!editShop)}>Edit shop details</button>{owner && <> · <Link className="link" to="/dashboard">Dashboard</Link></>}
        {admin && <> · <button className="link" onClick={async () => { if (confirm('Delete this whole shop?')) { await deleteShop(id); nav('/'); } }}>Delete shop (admin)</button></>}</p>}
    </section>
    {editShop && <ShopForm initial={shop} label="Save shop" onCancel={() => setEditShop(false)} onSubmit={async (v) => { const r = await updateShop(id, v); if (r.error) return r; setEditShop(false); load(); }} />}
    <h2>Products</h2>
    <section className="grid">{products.map((p, i) => <ProductCard key={p.id} p={p} i={i}
      onEdit={(x) => { setEditing(x); setTimeout(() => document.getElementById('pform')?.scrollIntoView({ behavior: 'smooth' }), 50); }}
      onDelete={manage ? async (pid) => { await deleteProduct(pid); load(); } : null} />)}</section>
    {!products.length && <p className="muted">No products yet.</p>}
    {manage && <ProductForm key={editing?.id || 'new'} shopId={id} uid={session.user.id} product={editing} onCancel={() => setEditing(null)} onDone={() => { setEditing(null); load(); }} />}
    <h2>Find us</h2>
    <div className="card" style={{ maxWidth: 560 }}>
      <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{(shop.address || 'Address not provided.') + (shop.country ? '\n' + shop.country : '')}</p>
      {shop.address && <p style={{ margin: '.8rem 0 0' }}><a className="link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`}>Open in Google Maps ↗</a></p>}
    </div>
    <h2>Contact</h2>
    <div className="card" style={{ maxWidth: 560 }}>
      {shop.contact_phone && <p style={{ margin: 0 }}><a href={`tel:${shop.contact_phone}`}>📞 {shop.contact_phone}</a> · <a target="_blank" rel="noreferrer" href={`https://wa.me/${digits}`}>WhatsApp</a></p>}
      {shop.contact_email && <p style={{ margin: '.5rem 0 0' }}><a href={`mailto:${shop.contact_email}`}>✉ {shop.contact_email}</a></p>}
      {!shop.contact_phone && !shop.contact_email && <p style={{ margin: 0 }}>No contact details yet.</p>}
      {manage && <p style={{ margin: '.8rem 0 0' }}><button className="link" onClick={() => { setEditShop(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{shop.contact_phone || shop.contact_email ? 'Edit contact' : 'Add contact details'}</button></p>}
    </div>
    <Reviews owner={owner} admin={admin} comments={comments} onSend={(fb) => submitFeedback(id, fb)} onDone={load} onDelete={async (cid) => { await deleteComment(cid); load(); }} />
  </>);
}
