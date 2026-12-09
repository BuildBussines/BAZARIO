import { useEffect, useRef, useState } from 'react';
import { useSettings, applyTheme, FONTS, DEFAULTS, PRESETS, isAdmin } from '../../services/settings';
const TEXTS = { heroBrand: 'Home: big brand name', heroTitle: 'Home: sub-heading', heroSub: 'Home: description', searchPlaceholder: 'Home: search box text', createShopTitle: 'Create shop: title', createShopIntro: 'Create shop: intro', loginTitle: 'Login: title', signupTitle: 'Sign-up: title', footerTagline: 'Footer: tagline', credits: 'Footer: credits line' };
const COLORS = { bg: 'Page background', surface: 'Cards & inputs', text: 'Main text', muted: 'Soft text', line: 'Borders', accent: 'Buttons & highlights', onAccent: 'Text on buttons' };
const STYLES = ['Silk ribbons', 'Aurora curtains', 'Liquid chrome', 'Neon strings', 'Soft gradient flow'];
export default function Appearance({ session }) {
  const { s, save } = useSettings(); const [d, setD] = useState(s); const [msg, setMsg] = useState(''); const [pname, setPname] = useState(''); const saved = useRef(s); saved.current = s;
  useEffect(() => { applyTheme(d); }, [d]);
  useEffect(() => () => applyTheme(saved.current), []);
  if (!isAdmin(session?.user.email)) return <p className="err">Admins only.</p>;
  const up = (grp, k, v) => setD({ ...d, [grp]: { ...d[grp], [k]: v } });
  const apply = (p) => setD({ ...d, colors: { ...p.colors }, fonts: { ...p.fonts }, paint: { ...d.paint, color: p.paint?.color || p.colors.accent } });
  const upPaint = (k, v) => setD({ ...d, paint: { ...d.paint, [k]: v } });
  const addPreset = () => { const n = pname.trim(); if (!n) return; setD({ ...d, presets: [...d.presets.filter((x) => x.name !== n), { name: n, colors: d.colors, fonts: d.fonts, paint: d.paint }] }); setPname(''); setMsg('Preset added — press Save changes to keep it.'); };
  const submit = async (e) => { e.preventDefault(); const r = await save(d); setMsg(r.error ? r.error.message : 'Saved ✓ — live for everyone'); };
  const chip = (p, del) => <span key={p.name} className="preset"><button type="button" className="link" onClick={() => apply(p)}><i style={{ background: p.colors.bg }} /><i style={{ background: p.colors.accent }} /> {p.name}</button>{del && <button type="button" className="link" onClick={() => setD({ ...d, presets: d.presets.filter((x) => x.name !== p.name) })}>✕</button>}</span>;
  return (
    <form onSubmit={submit} className="form admin">
      <p className="muted" style={{ margin: 0 }}>Changes preview instantly. Press Save to publish them to the whole site.</p>
      <h2>Preset themes</h2>
      <div className="presets">{PRESETS.map((p) => chip(p, false))}</div>
      {d.presets.length > 0 && <><p className="muted" style={{ margin: 0 }}>Your saved presets</p><div className="presets">{d.presets.map((p) => chip(p, true))}</div></>}
      <div className="arow"><input placeholder="Name this theme…" value={pname} onChange={(e) => setPname(e.target.value)} /><button type="button" className="btn small" onClick={addPreset}>Save as preset</button></div>
      <h2>Colours</h2>
      {Object.entries(COLORS).map(([k, label]) => <label key={k} className="arow">{label}<span><input type="color" value={d.colors[k]} onChange={(e) => up('colors', k, e.target.value)} /> <code>{d.colors[k]}</code></span></label>)}
      <h2>Fonts</h2>
      {['heading', 'body'].map((k) => <label key={k} className="arow">{k === 'heading' ? 'Headings' : 'Body text'}<select value={d.fonts[k]} onChange={(e) => up('fonts', k, e.target.value)}>{FONTS.map((f) => <option key={f} style={{ fontFamily: f }}>{f}</option>)}</select></label>)}
      <h2>Animated strip background</h2>
      <p className="muted" style={{ margin: 0 }}>A colourful animated strip flows across the middle of every page, behind your content. Pick a style below.</p>
      <label className="arow">Show animated strip<input type="checkbox" checked={d.paint.on} onChange={(e) => upPaint('on', e.target.checked)} style={{ width: 'auto' }} /></label>
      <label className="arow">Strip style<select value={d.paint.style ?? 0} onChange={(e) => upPaint('style', +e.target.value)}>{STYLES.map((n, k) => <option key={n} value={k}>{n}</option>)}</select></label>
      <label>Opacity: {d.paint.concentration}%<input type="range" min="0" max="100" value={d.paint.concentration} onChange={(e) => upPaint('concentration', +e.target.value)} /></label>
      <label>Blur: {d.paint.blur ?? 15}% (0 = sharp and prominent)<input type="range" min="0" max="100" value={d.paint.blur ?? 15} onChange={(e) => upPaint('blur', +e.target.value)} /></label>
      <label>Flow time: {d.paint.speed}s (higher = slower)<input type="range" min="8" max="60" value={d.paint.speed} onChange={(e) => upPaint('speed', +e.target.value)} /></label>
      <h2>Loading screen</h2>
      <label>Word shown while the site loads<input value={d.texts.loaderWord} onChange={(e) => up('texts', 'loaderWord', e.target.value)} /></label>
      <div className="qa"><button type="button" className="btn small" onClick={() => window.dispatchEvent(new CustomEvent('bz:loader', { detail: { word: d.texts.loaderWord, tagline: d.texts.heroTitle } }))}>▶ Preview loading screen</button></div>
      <p className="muted" style={{ margin: 0 }}>Plays your loading screen with the word above, even before you save. It also plays every time the site is opened or refreshed.</p>
      <h2>Text border</h2>
      <label className="arow">Apply to<select value={d.textBorder.mode} onChange={(e) => up('textBorder', 'mode', e.target.value)}><option value="off">No border</option><option value="headings">Headings only</option><option value="all">All text</option></select></label>
      <label className="arow">Border colour<span><input type="color" value={d.textBorder.color} onChange={(e) => up('textBorder', 'color', e.target.value)} /> <code>{d.textBorder.color}</code></span></label>
      <label>Border thickness: {d.textBorder.width}px<input type="range" min="0.5" max="3" step="0.5" value={d.textBorder.width} onChange={(e) => up('textBorder', 'width', +e.target.value)} /></label>
      <h2>Page texts</h2>
      {Object.entries(TEXTS).map(([k, label]) => <label key={k}>{label}<textarea rows={['heroSub', 'credits', 'createShopIntro'].includes(k) ? 2 : 1} value={d.texts[k]} onChange={(e) => up('texts', k, e.target.value)} /></label>)}
      {msg && <p className="err">{msg}</p>}
      <button className="btn">Save changes</button>
      <button type="button" className="link" onClick={() => setD({ ...DEFAULTS, presets: d.presets })}>Reset to defaults (then Save)</button>
    </form>
  );
}
