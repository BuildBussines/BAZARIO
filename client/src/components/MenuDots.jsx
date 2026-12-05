import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useCountry, COUNTRIES } from '../services/country';
export default function MenuDots({ session }) {
  const [open, setOpen] = useState(false); const ref = useRef(); const nav = useNavigate(); const { country, setCountry } = useCountry();
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', h); return () => document.removeEventListener('pointerdown', h);
  }, []);
  const close = () => setOpen(false);
  return (
    <div className="menu" ref={ref}>
      <button className="dots-btn" aria-label="Menu" onClick={() => setOpen(!open)}>⋮</button>
      {open && <div className="menu-pop">
        <label>Country<select value={country} onChange={(e) => setCountry(e.target.value)}><option value="All">All countries</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        {session ? <>
          <Link to="/dashboard" onClick={close}>Seller dashboard</Link>
          <Link to="/profile" onClick={close}>My profile</Link>
          <Link to="/favorites" onClick={close}>♥ My favourites</Link>
          <button className="link" onClick={async () => { await supabase.auth.signOut(); close(); nav('/'); }}>Log out</button>
        </> : <Link to="/auth" onClick={close}>Log in / Sign up</Link>}
      </div>}
    </div>
  );
}
