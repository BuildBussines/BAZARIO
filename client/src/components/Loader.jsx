import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../services/settings';
// Intro (~7s): letters fly in from deep 3D space, overshoot and settle, light streaks rush in.
// Plays on every full page load (including refresh). Admin can replay it with the 'bz:loader' event (Preview button).
const FLY = [[-640, -300, -200], [520, -380, 160], [-480, 340, -140], [60, -480, 220], [600, 300, -180], [-300, 440, 120], [420, -340, -220], [-620, 40, 200], [320, 460, -160], [-540, -420, 180], [560, 120, -120], [-200, -500, 150]];
const SPARKS = Array.from({ length: 18 }, (_, i) => ({ a: i * 20 + ((i * 37) % 13), d: `${0.15 + ((i * 0.37) % 2.6)}s`, c: ['#1E6BFF', '#19E3FF', '#7B2CFF', '#FF3FA4'][i % 4] }));
const TOTAL = 6300;
export default function Loader() {
  const { s } = useSettings(); const [show, setShow] = useState(true); const [out, setOut] = useState(false);
  const [run, setRun] = useState(0); const [ov, setOv] = useState(null); const closing = useRef();
  const word = ((ov && ov.word) || s.texts.loaderWord || 'BAZARIO').toUpperCase().slice(0, 12); const tagline = (ov && ov.tagline) || s.texts.heroTitle;
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish = () => { setOut(true); clearTimeout(closing.current); closing.current = setTimeout(() => { setShow(false); setOv(null); }, 900); };
  useEffect(() => {
    const replay = (e) => { clearTimeout(closing.current); setOv((e.detail && Object.keys(e.detail).length) ? e.detail : null); setOut(false); setRun((r) => r + 1); setShow(true); };
    window.addEventListener('bz:loader', replay); return () => window.removeEventListener('bz:loader', replay);
  }, []);
  useEffect(() => {
    if (!show) return;
    const to = setTimeout(finish, reduce ? 1500 : TOTAL); document.body.style.overflow = 'hidden';
    return () => { clearTimeout(to); document.body.style.overflow = ''; };
  }, [show, run]);
  if (!show) return null;
  return (
    <div key={run} className={`loader${out ? ' out' : ''}`} role="status" aria-label="Loading">
      <div className="lt-glow" />
      {SPARKS.map((p, k) => <b key={k} className="lt-sp" style={{ '--a': `${p.a}deg`, '--sd': p.d, '--sc': p.c }} />)}
      <div className="lt-stage">
        <h1 className="lt-word" aria-label={word}>{[...word].map((ch, i) => { const [x, y, rz] = FLY[i % FLY.length]; return <span key={i} style={{ '--x': `${x}px`, '--y': `${y}px`, '--rz': `${rz}deg`, '--d': `${0.2 + i * 0.2}s`, '--b': `${3.3 + i * 0.07}s` }}><i>{ch}</i></span>; })}</h1>
        <div className="lt-line" />
        <p className="lt-tag">{tagline}</p>
      </div>
      <button className="link lt-skip" onClick={finish}>Skip</button>
    </div>
  );
}
