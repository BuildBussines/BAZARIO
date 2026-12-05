import { Link, NavLink } from 'react-router-dom';
import { ADMIN_EMAIL } from '../services/settings';
import MenuDots from './MenuDots';
export default function Navbar({ session }) {
  return (
    <header className="nav">
      <Link to="/" className="brandlink"><img src="/logo.png" alt="" className="logo-img" /><span className="logo">BAZARIO</span></Link>
      <nav>
        <NavLink to="/">Marketplace</NavLink>
        {session ? <><NavLink to="/my-shop">My shop</NavLink><NavLink to="/dashboard">Dashboard</NavLink></> : <NavLink to="/auth" className="btn small">Sell with us</NavLink>}
        {session?.user.email === ADMIN_EMAIL && <NavLink to="/admin">Admin</NavLink>}
        <MenuDots session={session} />
      </nav>
    </header>
  );
}
