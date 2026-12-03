import { Link, NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { ADMIN_EMAIL } from '../services/settings';
export default function Navbar({ session }) {
  const nav = useNavigate();
  return (
    <header className="nav">
      <Link to="/" className="logo">BAZARIO</Link>
      <nav>
        <NavLink to="/">Marketplace</NavLink>
        {session ? (<>
          <NavLink to="/my-shop">My shop</NavLink>
          {session.user.email === ADMIN_EMAIL && <NavLink to="/admin">Admin</NavLink>}
          <button className="link" onClick={async () => { await supabase.auth.signOut(); nav('/'); }}>Log out</button>
        </>) : <NavLink to="/auth" className="btn small">Sell with us</NavLink>}
      </nav>
    </header>
  );
}
