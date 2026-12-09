import { useEffect, useState } from 'react';
import { useSettings } from '../services/settings';
// First-visit intro (~8.5s): letters fly in, then water fills the word. Shown once per browser session.
const FLY = [[-620, -320, -200], [520, -420, 160], [-520, 360, -140], [40, -520, 220], [620, 320, -180], [-320, 460, 120], [420, -360, -220], [-660, 20, 200], [300, 480, -160]];
const wave = (amp, per, ph) => { let d = `M0,${(amp * Math.sin(ph)).toFixed(1)}`; for (let x = 10; x <= 1500; x += 10) d += ` L${x},${(amp * Math.sin((2 * Math.PI * x) / per + ph)).toFixed(1)}`; return d + ' L1500,400 L0,400 Z'; };
const BACK = wave(9, 250, 2), FRONT = wave(7, 250, 0);
const TOTAL = 8500;
export default function Loader() {
  const { s } = useSettings(); const word = (s.texts.loaderWord || 'BAZARIO').toUpperCase().slice(0, 12);
  const [show, setShow] = useState(() => { try { return !sessionStorage.getItem('bz_intro'); } catch { return true; } });
  const [out, setOut] = useState(false); const [pct, setPct] = useState(0);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish = () => { setOut(true); setTimeout(() => { try { sessionStorage.setItem('bz_intro', '1'); } catch {} setShow(false); }, 900); };
  useEffect(() => {
    if (!show) return;
    const t0 = Date.now(); const total = reduce ? 1500 : TOTAL;
    const iv = setInterval(() => setPct(Math.max(0, Math.min(100, Math.round(((Date.now() - t0 - 4200) / 3400) * 100)))), 100);
    const to = setTimeout(finish, total); document.body.style.overflow = 'hidden';
    return () => { clearInterval(iv); clearTimeout(to); document.body.style.overflow = ''; };
  }, [show]);
  if (!show) return null;
  const n = word.length, step = Math.min(130, 900 / n), fs = Math.min(165, step * 1.3);
  const X = (i) => 500 + (i - (n - 1) / 2) * step;
  return (
    <div className={`loader${out ? ' out' : ''}`} role="status" aria-label="Loading">
      <svg viewBox="0 0 1000 260" aria-hidden="true">
        <defs>
          <clipPath id="lt-clip">{[...word].map((ch, i) => <text key={i} className="ltr-base" x={X(i)} y="190" fontSize={fs}>{ch}</text>)}</clipPath>
          <linearGradient id="lt-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7DE9FF" /><stop offset="1" stopColor="#1E6BFF" /></linearGradient>
        </defs>
        <g clipPath="url(#lt-clip)"><g className="water">
          <path className="wave b" d={BACK} fill="#7DE9FF" opacity=".55" /><path className="wave" d={FRONT} fill="url(#lt-w)" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <circle key={k} className="bub" cx={120 + k * 110} cy="330" r={3 + (k % 3) * 2} style={{ '--bd': `${4.6 + k * 0.35}s` }} />)}
        </g></g>
        {[...word].map((ch, i) => { const [dx, dy, r] = FLY[i % FLY.length]; return <text key={i} className="ltr" x={X(i)} y="190" fontSize={fs} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--r': `${r}deg`, '--d': `${i * 0.33}s` }}>{ch}</text>; })}
      </svg>
      <div className="lt-note">{pct <= 0 ? 'Loading…' : `${pct}%`}</div>
      <button className="link lt-skip" onClick={finish}>Skip</button>
    </div>
  );
}
