import { useEffect, useRef, useState } from 'react';
// Auto-scrolling slider; swipe/drag or use arrows. Pauses on hover.
export default function Carousel({ images }) {
  const [i, setI] = useState(0); const [hold, setHold] = useState(false); const x0 = useRef(null); const n = images.length;
  useEffect(() => {
    if (n < 2 || hold) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 3500);
    return () => clearInterval(t);
  }, [n, hold, i]);
  if (!n) return null;
  const go = (d) => setI((x) => (x + d + n) % n);
  const up = (e) => { if (x0.current == null) return; const dx = e.clientX - x0.current; x0.current = null; if (Math.abs(dx) > 35) go(dx < 0 ? 1 : -1); };
  return (
    <div className="carousel" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={up} onPointerCancel={() => { x0.current = null; }}>
      <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>{images.map((src) => <img key={src} src={src} alt="" loading="lazy" draggable="false" />)}</div>
      {n > 1 && <>
        <button type="button" className="arrow l" onClick={() => go(-1)} aria-label="Previous">‹</button>
        <button type="button" className="arrow r" onClick={() => go(1)} aria-label="Next">›</button>
        <div className="dots">{images.map((_, k) => <button type="button" key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} />)}</div>
      </>}
    </div>
  );
}
