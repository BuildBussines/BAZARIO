import Tilt from './Tilt';
export default function ProductCard({ p, i, onDelete }) {
  return (
    <div className="enter" style={{ animationDelay: `${i * 60}ms` }}>
      <Tilt className="card product">
        {p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" />}
        <h3>{p.title}</h3><p>{p.description}</p>
        <div className="row"><strong>Rs {Number(p.price).toLocaleString()}</strong>
          {onDelete && <button className="link" onClick={() => onDelete(p.id)}>Remove</button>}</div>
      </Tilt>
    </div>
  );
}
