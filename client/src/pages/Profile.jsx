import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { myShop } from '../services/api';
import { ADMIN_EMAIL } from '../services/settings';
export default function Profile({ session }) {
  const u = session.user; const nav = useNavigate(); const [shop, setShop] = useState(undefined);
  useEffect(() => { myShop(u.id).then(setShop); }, []);
  const name = u.user_metadata?.full_name || u.email.split('@')[0]; const pic = u.user_metadata?.avatar_url || u.user_metadata?.picture;
  return (
    <div className="form enter">
      <div className="avatar">{pic ? <img src={pic} alt="" referrerPolicy="no-referrer" /> : name[0].toUpperCase()}</div>
      <h2 style={{ margin: 0 }}>{name}</h2>
      <p className="muted" style={{ margin: 0 }}>{u.email}{u.email === ADMIN_EMAIL && ' · Admin'}</p>
      <p className="muted" style={{ margin: 0 }}>Signed in with {u.app_metadata?.provider || 'email'} · Joined {new Date(u.created_at).toLocaleDateString()}</p>
      {shop === undefined ? null : shop ? <Link className="btn" to={`/shop/${shop.id}`}>Go to my shop: {shop.name}</Link> : <Link className="btn" to="/my-shop">Open your shop</Link>}
      <Link className="btn ghost" to="/dashboard">Seller dashboard</Link>
      <button className="link" onClick={async () => { await supabase.auth.signOut(); nav('/'); }}>Log out</button>
    </div>
  );
}
