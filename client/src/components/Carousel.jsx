import { useEffect, useState } from 'react';
// Auto-scrolling photo slider; pauses on hover.
export default function Carousel({ images }) {
  const [i, setI] = useState(0); const [hold, setHold] = useState(false);
  useEffect(() => {
    if (images.length < 2 || hold) return;
    const t = setInterval(() => setI((x) => (x + 1) % images.length), 3000);
    return () => clearInterval(t);
  }, [images.length, hold]);
  if (!images.length) return null;
  return (
    <div className="carousel" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>{images.map((src) => <img key={src} src={src} alt="" loading="lazy" />)}</div>
      {images.length > 1 && <div className="dots">{images.map((_, n) => <button type="button" key={n} className={n === i ? 'on' : ''} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`} />)}</div>}
    </div>
  );
}
