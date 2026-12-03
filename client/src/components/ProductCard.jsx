import Tilt from './Tilt';
import Carousel from './Carousel';
import { imagesOf } from '../services/api';
export default function ProductCard({ p, i, onDelete, onEdit }) {
  return (
    <div className="enter" style={{ animationDelay: `${i * 60}ms` }}>
      <Tilt className="card product">
        <Carousel images={imagesOf(p)} />
        <h3>{p.title}</h3><p>{p.description}</p>
        <div className="row"><strong>Rs {Number(p.price).toLocaleString()}</strong>
          {onDelete && <span><button className="link" onClick={() => onEdit(p)}>Edit</button> · <button className="link" onClick={() => onDelete(p.id)}>Remove</button></span>}</div>
      </Tilt>
    </div>
  );
}
