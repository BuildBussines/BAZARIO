import { finalPrice } from '../services/api';
export default function Price({ p }) {
  const d = p.discount_percent || 0; const fmt = (n) => `Rs ${Number(n).toLocaleString()}`;
  return d > 0
    ? <span className="price-wrap"><strong>{fmt(finalPrice(p))}</strong> <s className="muted">{fmt(p.price)}</s> <span className="tag inline">-{d}%</span></span>
    : <strong>{fmt(p.price)}</strong>;
}
