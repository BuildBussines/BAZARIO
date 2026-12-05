import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { myShop, updateShop, deleteProduct, deleteComment, finalPrice } from '../services/api';
import { LABELS, monthly, fmt } from '../services/stats';
import AreaChart from '../components/admin/AreaChart';
import ProductForm from '../components/ProductForm';
import ShopForm from '../components/ShopForm';
const NAV = [['overview', '◧', 'Dashboard'], ['products', '▣', 'Products'], ['reviews', '✎', 'Reviews'], ['shop', '⌂', 'Shop details']];
const BARS = ['var(--accent)', '#2fa36b', '#e0a21a', '#d64545', '#3a9bd9'];
export default function Dashboard({ session }) {
  const uid = session.user.id; const [shop, setShop] = useState(undefined); const [d, setD] = useState(null);
  const [tab, setTab] = useState('overview'); const [editing, setEditing] = useState(null); const [adding, setAdding] = useState(false); const [msg, setMsg] = useState('');
  const load = async () => {
    const s = await myShop(uid); setShop(s); if (!s) return;
    const [p, r, c, f] = await Promise.all([
      supabase.from('products').select('*').eq('shop_id', s.id).order('created_at', { ascending: false }),
      supabase.from('ratings').select('stars,product_id,created_at').eq('shop_id', s.id),
      supabase.from('comments').select('*').eq('shop_id', s.id).order('created_at', { ascending: false }),
      supabase.from('favorites').select('user_id', { count: 'exact', head: true }).eq('shop_id', s.id)]);
    setD({ products: p.data || [], ratings: r.data || [], comments: c.data || [], favs: f.count || 0 });
  };
  useEffect(() => { load(); }, []);
  if (shop === undefined) return null;
  if (!shop) return <div className="panel" style={{ maxWidth: 520, margin: '2rem auto', textAlign: 'center' }}><h3>No shop yet</h3><p className="muted">Create your shop to unlock your seller dashboard.</p><Link className="btn" to="/my-shop">Create my shop</Link></div>;
  if (!d) return <p className="muted">Loading…</p>;
  const title = NAV.find((n) => n[0] === tab)[2];
  const avg = (rows) => (rows.length ? rows.reduce((a, b) => a + b.stars, 0) / rows.length : 0);
  const byProduct = d.products.map((p) => { const r = d.ratings.filter((x) => x.product_id === p.id); return { p, avg: avg(r), n: r.length }; });
  const pname = Object.fromEntries(d.products.map((p) => [p.id, p.title]));
  const done = () => { setEditing(null); setAdding(false); load(); };
  const stats = [['Products', d.products.length, `${monthly(d.products)[11]} added this month`, '▣', 'var(--accent)'], ['Rating', d.ratings.length ? avg(d.ratings).toFixed(1) + ' ★' : '–', `${d.ratings.length} ratings`, '★', '#e0a21a'],
    ['Reviews', d.comments.length, 'comments received', '✎', '#d64545'], ['Saved by', d.favs, 'people favourited you', '♥', '#2fa36b']];
  let body;
  if (tab === 'overview') body = (<>
    <div className="stats">{stats.map(([l, v, sub, ic, col]) => <div className="stat" key={l} style={{ '--c': col }}><div><small>{l}</small><strong>{v}</strong><em>{sub}</em></div><span className="sicon">{ic}</span></div>)}</div>
    <div className="dgrid">
      <section className="panel"><div className="phead"><h3>Activity</h3><span className="legend"><i style={{ background: 'var(--accent)' }} />Ratings <i style={{ background: '#2fa36b' }} />Comments</span></div>
        <AreaChart labels={LABELS} series={[{ values: monthly(d.ratings), color: 'var(--accent)' }, { values: monthly(d.comments), color: '#2fa36b' }]} /></section>
      <section className="panel"><div className="phead"><h3>Top rated products</h3></div>
        {[...byProduct].filter((x) => x.n).sort((a, b) => b.avg - a.avg).slice(0, 5).map((x, k) => <div key={x.p.id} className="prow"><div className="row"><span>{x.p.title}</span><small>{x.avg.toFixed(1)} ★ · {x.n}</small></div><div className="bar"><b style={{ width: `${(x.avg / 5) * 100}%`, background: BARS[k] }} /></div></div>)}
        {!byProduct.some((x) => x.n) && <p className="muted">Product ratings will show up here.</p>}</section>
    </div>
    <div className="dgrid">
      <section className="panel"><div className="phead"><h3>Quick actions</h3></div><div className="qa">
        <button className="btn" onClick={() => { setTab('products'); setAdding(true); }}>+ Add product</button><Link className="btn" to={`/shop/${shop.id}`}>View my shop</Link><button className="btn ghost" onClick={() => setTab('shop')}>Edit details</button></div>
        <p className="muted" style={{ marginBottom: 0 }}>Share your shop: <code>{window.location.origin}/shop/{shop.id}</code></p></section>
      <section className="panel"><div className="phead"><h3>Latest reviews</h3><button className="link" onClick={() => setTab('reviews')}>View all</button></div>
        {d.comments.slice(0, 3).map((c) => <div key={c.id} className="msg"><strong>{c.author_name}</strong><small> · {fmt(c.created_at)}</small><p>{c.body}</p></div>)}{!d.comments.length && <p className="muted">No reviews yet.</p>}</section>
    </div></>);
  else if (tab === 'products') body = (<>
    <section className="panel"><div className="phead"><h3>My products ({d.products.length})</h3><button className="btn small" onClick={() => { setEditing(null); setAdding(true); }}>+ Add product</button></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Product</th><th>Price</th><th>Discount</th><th>Rating</th><th>Added</th><th /></tr></thead><tbody>
        {byProduct.map(({ p, avg: a, n }) => <tr key={p.id}><td><Link to={`/product/${p.id}`}>{p.title}</Link></td><td>Rs {finalPrice(p).toLocaleString()}</td><td>{p.discount_percent ? `-${p.discount_percent}%` : '–'}</td><td>{n ? `${a.toFixed(1)} ★ (${n})` : '–'}</td><td>{fmt(p.created_at)}</td>
          <td><button className="btn small" onClick={() => { setAdding(false); setEditing(p); }}>Edit</button> <button className="link danger" onClick={async () => { if (confirm('Delete this product?')) { await deleteProduct(p.id); load(); } }}>Delete</button></td></tr>)}
        {!d.products.length && <tr><td colSpan="6" className="muted">No products yet. Add your first one!</td></tr>}</tbody></table></div></section>
    {(adding || editing) && <section className="panel"><ProductForm key={editing?.id || 'new'} shopId={shop.id} uid={uid} product={editing} onCancel={() => { setEditing(null); setAdding(false); }} onDone={done} /></section>}</>);
  else if (tab === 'reviews') body = (<section className="panel"><div className="phead"><h3>Reviews ({d.comments.length})</h3></div>
    {d.comments.map((c) => <div key={c.id} className="msg"><strong>{c.author_name}</strong><small> · {fmt(c.created_at)}{c.product_id ? ` · on ${pname[c.product_id] || 'a product'}` : ''}</small><p>{c.body}</p></div>)}{!d.comments.length && <p className="muted">No reviews yet.</p>}</section>);
  else body = (<section className="panel">{msg && <p className="err">{msg}</p>}<ShopForm initial={shop} label="Save shop" onSubmit={async (v) => { const r = await updateShop(shop.id, v); if (r.error) return r; setMsg('Saved ✓'); load(); }} /></section>);
  return (
    <div className="dash">
      <aside className="dside"><h4>{shop.name}</h4><nav className="dnav">{NAV.map(([k, ic, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setMsg(''); }}><span>{ic}</span>{l}</button>)}</nav></aside>
      <div className="dmain"><div className="dtop"><h1>{title}</h1><small className="muted">Seller / {title}</small></div>{body}</div>
    </div>
  );
}
