import { Link } from 'react-router-dom';
import Tilt from './Tilt';
import Price from './Price';
import Carousel from './Carousel';
import { imagesOf } from '../services/api';
export default function ProductCard({ p, i, onDelete, onEdit }) {
  return (
    <div className="enter" style={{ animationDelay: `${i * 60}ms` }}>
      <Tilt className="card product">
        <div className="imgwrap"><Carousel images={imagesOf(p)} />{p.discount_percent > 0 && <span className="tag">-{p.discount_percent}% OFF</span>}</div>
        <h3><Link to={`/product/${p.id}`}>{p.title}</Link></h3><p>{p.description?.slice(0, 90)}</p>
        <div className="row"><Price p={p} /><Link className="link" to={`/product/${p.id}`}>View details →</Link></div>
        {onDelete && <div className="row" style={{ marginTop: '.5rem' }}><button className="link" onClick={() => onEdit(p)}>Edit</button><button className="link" onClick={() => onDelete(p.id)}>Remove</button></div>}
      </Tilt>
    </div>
  );
}
