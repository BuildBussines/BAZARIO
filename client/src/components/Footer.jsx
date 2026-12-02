import { Link } from 'react-router-dom';
export default function Footer() {
  return (
    <footer className="footer">
      <strong className="logo">BAZARIO</strong>
      <nav><Link to="/">Marketplace</Link><Link to="/my-shop">Open a shop</Link><Link to="/auth">Sign in</Link></nav>
      <small>© {new Date().getFullYear()} BAZARIO. Built to empower women entrepreneurs.</small>
    </footer>
  );
}
