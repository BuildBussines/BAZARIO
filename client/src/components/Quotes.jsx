import { useEffect, useState } from 'react';
import { useSettings } from '../services/settings';
export default function Quotes() {
  const { s } = useSettings(); const [q, setQ] = useState(null);
  useEffect(() => {
    const list = s.quotes.filter((x) => x.trim()); if (!list.length) return;
    let hide; const show = () => { setQ(list[Math.floor(Math.random() * list.length)]); clearTimeout(hide); hide = setTimeout(() => setQ(null), 9000); };
    const first = setTimeout(show, 6000); const iv = setInterval(show, Math.max(15, s.quoteEvery) * 1000);
    return () => { clearTimeout(first); clearTimeout(hide); clearInterval(iv); };
  }, [s.quotes, s.quoteEvery]);
  return q ? <div className="quote" role="status"><p>“{q}”</p><button className="link" onClick={() => setQ(null)} aria-label="Close">✕</button></div> : null;
}
