import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { ADMIN_EMAIL } from '../services/settings';
import { deleteShop, deleteProduct, deleteComment, finalPrice } from '../services/api';
import AreaChart from '../components/admin/AreaChart';
import Appearance from '../components/admin/Appearance';
const NAV = [['overview', '◧', 'Dashboard'], ['shops', '⌂', 'Shops'], ['products', '▣', 'Products'], ['reviews', '✎', 'Reviews'], ['look', '✦', 'Appearance']];
const BARS = ['var(--accent)', '#2fa36b', '#e0a21a', '#d64545', '#3a9bd9'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const now = new Date();
const LABELS = Array.from({ length: 12 }, (_, i) => MON[new Date(now.getFullYear(), now.getMonth() - (11 - i), 1).getMonth()]);
const monthly = (rows) => { const out = Array(12).fill(0); rows.forEach((r) => { const d = new Date(r.created_at); const k = (now.getFullYear() - d.getFullYear()) * 12 + now.getMonth() - d.getMonth(); if (k >= 0 && k < 12) out[11 - k]++; }); return out; };
const fmt = (d) => new Date(d).toLocaleDateString();
export default function Admin({ session }) {
  const [tab, setTab] = useState('overview'); const [d, setD] = useState(null); const [q, setQ] = useState('');
  const admin = session?.user.email === ADMIN_EMAIL;
  const load = async () => {
    const [s, p, r, c] = await Promise.all([
      supabase.from('shops').select('id,name,category,country,owner_name,created_at'),
      supabase.from('products').select('id,title,price,discount_percent,shop_id,created_at'),
      supabase.from('ratings').select('stars,created_at'),
      supabase.from('comments').select('id,author_name,body,created_at,shop_id,product_id').order('created_at', { ascending: false }).limit(200)]);
    setD({ shops: s.data || [], products: p.data || [], ratings: r.data || [], comments: c.data || [] });
  };
  useEffect(() => { if (admin) load(); }, [admin]);
  const names = useMemo(() => Object.fromEntries((d?.shops || []).map((s) => [s.id, s.name])), [d]);
  const pc = useMemo(() => { const m = {}; (d?.products || []).forEach((p) => { m[p.shop_id] = (m[p.shop_id] || 0) + 1; }); return m; }, [d]);
  if (!admin) return <p className="err">Admins only.</p>;
  const title = NAV.find((n) => n[0] === tab)[2];
  const delShop = async (id) => { if (confirm('Delete this shop and all its products?')) { await deleteShop(id); load(); } };
  const shopRows = (rows) => (
    <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Shop</th><th>Category</th><th>Country</th><th>Products</th><th>Created</th><th /></tr></thead>
      <tbody>{rows.map((s) => <tr key={s.id}><td><Link to={`/shop/${s.id}`}>{s.name}</Link></td><td><span className="chip">{s.category}</span></td><td>{s.country || '–'}</td><td>{pc[s.id] || 0}</td><td>{fmt(s.created_at)}</td>
        <td><Link className="btn small" to={`/shop/${s.id}`}>View</Link> <button className="link danger" onClick={() => delShop(s.id)}>Delete</button></td></tr>)}
        {!rows.length && <tr><td colSpan="6" className="muted">Nothing here yet.</td></tr>}</tbody></table></div>);
  let body = null;
  if (tab === 'look') body = <section className="panel"><Appearance session={session} /></section>;
  else if (!d) body = <p className="muted">Loading…</p>;
  else if (tab === 'overview') {
    const sum = d.ratings.reduce((a, b) => a + b.stars, 0); const m0 = (rows) => monthly(rows)[11];
    const stats = [['Shops', d.shops.length, `${m0(d.shops)} new this month`, '⌂', 'var(--accent)'], ['Products', d.products.length, `${m0(d.products)} added this month`, '▣', '#2fa36b'],
      ['Average rating', d.ratings.length ? (sum / d.ratings.length).toFixed(1) + ' ★' : '–', `${d.ratings.length} ratings`, '★', '#e0a21a'], ['Comments', d.comments.length, 'Latest 200 shown', '✎', '#d64545']];
    const cats = Object.entries(d.shops.reduce((a, s) => ({ ...a, [s.category]: (a[s.category] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const recent = [...d.shops].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
    body = (<>
      <div className="stats">{stats.map(([l, v, sub, ic, col]) => <div className="stat" key={l} style={{ '--c': col }}><div><small>{l}</small><strong>{v}</strong><em>{sub}</em></div><span className="sicon">{ic}</span></div>)}</div>
      <div className="dgrid">
        <section className="panel"><div className="phead"><h3>Monthly recap</h3><span className="legend"><i style={{ background: 'var(--accent)' }} />Shops <i style={{ background: '#2fa36b' }} />Products</span></div>
          <AreaChart labels={LABELS} series={[{ values: monthly(d.shops), color: 'var(--accent)' }, { values: monthly(d.products), color: '#2fa36b' }]} /></section>
        <section className="panel"><div className="phead"><h3>Shops by category</h3></div>
          {cats.map(([c, n], k) => <div key={c} className="prow"><div className="row"><span>{c}</span><small>{n} shop{n > 1 ? 's' : ''}</small></div><div className="bar"><b style={{ width: `${(n / d.shops.length) * 100}%`, background: BARS[k] }} /></div></div>)}
          {!cats.length && <p className="muted">No shops yet.</p>}</section>
      </div>
      <div className="dgrid">
        <section className="panel"><div className="phead"><h3>Recent shops</h3><button className="link" onClick={() => setTab('shops')}>View all</button></div>{shopRows(recent)}</section>
        <section className="panel"><div className="phead"><h3>Latest reviews</h3><button className="link" onClick={() => setTab('reviews')}>View all</button></div>
          {d.comments.slice(0, 4).map((c) => <div key={c.id} className="msg"><strong>{c.author_name}</strong><small> · {fmt(c.created_at)}</small><p>{c.body}</p></div>)}
          {!d.comments.length && <p className="muted">No reviews yet.</p>}</section>
      </div></>);
  } else if (tab === 'shops') body = <section className="panel"><div className="phead"><h3>All shops ({d.shops.length})</h3><input className="dsearch" placeholder="Search shops…" value={q} onChange={(e) => setQ(e.target.value)} /></div>{shopRows(d.shops.filter((s) => s.name.toLowerCase().includes(q.toLowerCase())))}</section>;
  else if (tab === 'products') body = (
    <section className="panel"><div className="phead"><h3>All products ({d.products.length})</h3><input className="dsearch" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Product</th><th>Shop</th><th>Price</th><th>Discount</th><th>Added</th><th /></tr></thead><tbody>
        {d.products.filter((p) => p.title.toLowerCase().includes(q.toLowerCase())).map((p) => <tr key={p.id}><td><Link to={`/product/${p.id}`}>{p.title}</Link></td><td>{names[p.shop_id] || '–'}</td><td>Rs {finalPrice(p).toLocaleString()}</td><td>{p.discount_percent ? `-${p.discount_percent}%` : '–'}</td><td>{fmt(p.created_at)}</td>
          <td><button className="link danger" onClick={async () => { if (confirm('Delete this product?')) { await deleteProduct(p.id); load(); } }}>Delete</button></td></tr>)}</tbody></table></div></section>);
  else if (tab === 'reviews') body = (
    <section className="panel"><div className="phead"><h3>Comments ({d.comments.length})</h3></div>
      {d.comments.map((c) => <div key={c.id} className="msg"><strong>{c.author_name}</strong><small> · {fmt(c.created_at)} · on {names[c.shop_id] || 'a shop'}{c.product_id ? ' (product)' : ''}</small><p>{c.body}</p>
        <button className="link danger" onClick={async () => { await deleteComment(c.id); load(); }}>Delete</button></div>)}{!d.comments.length && <p className="muted">No comments yet.</p>}</section>);
  return (
    <div className="dash">
      <aside className="dside"><h4>BAZARIO Admin</h4><nav className="dnav">{NAV.map(([k, ic, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setQ(''); }}><span>{ic}</span>{l}</button>)}</nav></aside>
      <div className="dmain">
        <div className="dtop"><h1>{title}</h1><small className="muted">Home / {title}</small></div>
        {body}
      </div>
    </div>
  );
}
