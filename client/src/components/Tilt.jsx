import { useRef } from 'react';
// 3D tilt on hover using CSS perspective; transform-only, so it stays light.
export default function Tilt({ children, className = '' }) {
  const r = useRef();
  const move = (e) => {
    const b = r.current.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
    r.current.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(8px)`;
  };
  const leave = () => (r.current.style.transform = '');
  return <div className="tilt-wrap"><div ref={r} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={leave}>{children}</div></div>;
}
