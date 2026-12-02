import { Link } from 'react-router-dom';
import Tilt from './Tilt';
import Stars from './Stars';
export default function ShopCard({ shop, i }) {
  return (
    <Link to={`/shop/${shop.id}`} className="enter" style={{ animationDelay: `${i * 60}ms` }}>
      <Tilt className="card">
        <span className="chip">{shop.category}</span>
        <h3>{shop.name}</h3>
        <p>{shop.description?.slice(0, 90)}</p>
        <div className="row"><Stars value={shop.avg} size={16} /><small>{shop.count ? `${shop.avg.toFixed(1)} (${shop.count})` : 'New'}</small></div>
      </Tilt>
    </Link>
  );
}
