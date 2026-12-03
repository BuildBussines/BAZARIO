import { useEffect, useRef, useState } from 'react';
import { useSettings, applyTheme, FONTS, DEFAULTS, ADMIN_EMAIL } from '../services/settings';
const TEXTS = { heroTitle: 'Home: headline', heroSub: 'Home: subtitle', searchPlaceholder: 'Home: search box text', createShopTitle: 'Create shop: title', createShopIntro: 'Create shop: intro', loginTitle: 'Login: title', signupTitle: 'Sign-up: title', footerTagline: 'Footer: tagline', credits: 'Footer: credits line' };
const COLORS = { bg: 'Page background', surface: 'Cards & inputs', text: 'Main text', muted: 'Soft text', line: 'Borders', accent: 'Buttons & highlights', onAccent: 'Text on buttons' };
export default function Admin({ session }) {
  const { s, save } = useSettings(); const [d, setD] = useState(s); const [msg, setMsg] = useState(''); const saved = useRef(s); saved.current = s;
  useEffect(() => { applyTheme(d); }, [d]);
  useEffect(() => () => applyTheme(saved.current), []);
  if (session?.user.email !== ADMIN_EMAIL) return <p className="err">Admins only.</p>;
  const up = (grp, k, v) => setD({ ...d, [grp]: { ...d[grp], [k]: v } });
  const submit = async (e) => { e.preventDefault(); const r = await save({ ...d, quotes: d.quotes.filter((x) => x.trim()) }); setMsg(r.error ? r.error.message : 'Saved ✓ — live for everyone'); };
  return (
    <form onSubmit={submit} className="form admin">
      <h1>Admin panel</h1><p className="muted">Changes preview instantly. Press Save to publish them to the whole site.</p>
      <h2>Colours</h2>
      {Object.entries(COLORS).map(([k, label]) => <label key={k} className="arow">{label}<span><input type="color" value={d.colors[k]} onChange={(e) => up('colors', k, e.target.value)} /> <code>{d.colors[k]}</code></span></label>)}
      <h2>Fonts</h2>
      {['heading', 'body'].map((k) => <label key={k} className="arow">{k === 'heading' ? 'Headings' : 'Body text'}<select value={d.fonts[k]} onChange={(e) => up('fonts', k, e.target.value)}>{FONTS.map((f) => <option key={f}>{f}</option>)}</select></label>)}
      <h2>Page texts</h2>
      {Object.entries(TEXTS).map(([k, label]) => <label key={k}>{label}<textarea rows={k.includes('Sub') || k.includes('credits') || k.includes('Intro') ? 2 : 1} value={d.texts[k]} onChange={(e) => up('texts', k, e.target.value)} /></label>)}
      <h2>Pop-up quotes</h2>
      <label>One quote per line<textarea rows={6} value={d.quotes.join('\n')} onChange={(e) => setD({ ...d, quotes: e.target.value.split('\n') })} /></label>
      <label className="arow">Show every (seconds)<input type="number" min="15" value={d.quoteEvery} onChange={(e) => setD({ ...d, quoteEvery: +e.target.value })} /></label>
      {msg && <p className="err">{msg}</p>}
      <button className="btn">Save changes</button>
      <button type="button" className="link" onClick={() => setD(DEFAULTS)}>Reset to defaults (then Save)</button>
    </form>
  );
}
