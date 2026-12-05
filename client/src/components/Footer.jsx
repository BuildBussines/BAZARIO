import { Link } from 'react-router-dom';
import { useSettings, isAdmin, SUPPORT_EMAIL } from '../services/settings';
export default function Footer({ session }) {
  const { s } = useSettings(); const admin = isAdmin(session?.user.email);
  return (
    <footer className="footer">
      <div className="fgrid">
        <div><span className="logo">BAZARIO</span><p className="muted">{s.texts.footerTagline}</p></div>
        <div className="fcol"><h4>Explore</h4><Link to="/">Marketplace</Link><Link to="/">All categories</Link></div>
        <div className="fcol"><h4>Sellers</h4><Link to="/my-shop">Open a shop</Link><Link to="/auth">Seller login</Link></div>
        <div className="fcol"><h4>Company</h4><a href={`mailto:${SUPPORT_EMAIL}`}>Contact us</a>{admin && <Link to="/admin">Admin panel</Link>}</div>
      </div>
      <div className="fbar"><small>© {new Date().getFullYear()} BAZARIO. All rights reserved.</small><small>{s.texts.credits}</small></div>
    </footer>
  );
}
