import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
export const ADMIN_EMAIL = 'cmstrades5@gmail.com';
export const SUPPORT_EMAIL = 'bazariosupports@gmail.com';
export const ADMINS = [ADMIN_EMAIL, SUPPORT_EMAIL];
export const isAdmin = (email) => ADMINS.includes((email || '').toLowerCase());
export const FONTS = ['Inter', 'Jost', 'Poppins', 'Montserrat', 'Playfair Display', 'Lora', 'Raleway', 'DM Sans', 'Nunito', 'Open Sans', 'Roboto', 'Cormorant Garamond', 'Space Grotesk', 'Outfit', 'Manrope', 'Quicksand', 'Josefin Sans', 'Work Sans', 'Rubik', 'Sora', 'Urbanist', 'Lexend', 'Fraunces'];
export const DEFAULTS = {
  colors: { bg: '#F4F5EE', surface: '#FFFFFF', text: '#0F1F17', muted: '#6B7F67', line: '#DDE0D0', accent: '#3E5A3F', onAccent: '#FFFFFF' },
  fonts: { heading: 'Jost', body: 'Inter' },
  texts: {
    loaderWord: 'BAZARIO',
    heroBrand: 'BAZARIO',
    heroTitle: 'Made by makers. Found here.',
    heroSub: 'Discover independent shops run by passionate entrepreneurs — one beautiful page at a time.',
    searchPlaceholder: 'Search shops…',
    createShopTitle: 'Create your shop',
    createShopIntro: 'Tell buyers who you are and where to find you.',
    loginTitle: 'Welcome back', signupTitle: 'Open your shop',
    footerTagline: 'A marketplace where every entrepreneur can open a shop and grow.',
    credits: 'Crafted with care for entrepreneurs · Powered by React & Supabase'
  },
  presets: [],
  paint: { on: true, color: '#3E5A3F', concentration: 65, speed: 24, style: 0, blur: 15 },
  textBorder: { mode: 'off', width: 1, color: '#000000' }
};
const merge = (v = {}) => ({ ...DEFAULTS, ...v, colors: { ...DEFAULTS.colors, ...v.colors }, fonts: { ...DEFAULTS.fonts, ...v.fonts }, texts: { ...DEFAULTS.texts, ...v.texts }, presets: v.presets ?? [], paint: { ...DEFAULTS.paint, ...v.paint }, textBorder: { ...DEFAULTS.textBorder, ...v.textBorder } });
const _rgb = (h) => (/^#[0-9a-f]{6}$/i.test(h) ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : [0, 0, 0]);
const _a = (h, p) => { const [r, g, b] = _rgb(h); return `rgba(${r},${g},${b},${p / 100})`; };
const _mix = (h1, h2, w) => { const a = _rgb(h1), b = _rgb(h2); return `rgb(${a.map((v, i) => Math.round(v * w + b[i] * (1 - w))).join(',')})`; };
const ACC_P = [5, 8, 9, 14, 22, 35, 38, 45, 60, 70], SUR_P = [70, 78, 86];
export function applyTheme({ colors, fonts, paint = DEFAULTS.paint, textBorder = DEFAULTS.textBorder }) {
  const r = document.documentElement.style;
  r.setProperty('--paint-color', paint.color); r.setProperty('--paint-alpha', String(Math.pow(paint.concentration / 100, 0.7) * 0.9)); r.setProperty('--paint-speed', `${paint.speed}s`); r.setProperty('--paint-style', String(paint.style ?? 0)); r.setProperty('--paint-blur', String(paint.blur ?? 15));
  document.documentElement.dataset.paint = paint.on ? 'on' : 'off';
  r.setProperty('--tsw', `${textBorder.width}px`); r.setProperty('--tsc', textBorder.color); document.documentElement.dataset.tstroke = textBorder.mode;
  const m = { bg: '--bg', surface: '--surface', text: '--text', muted: '--muted', line: '--line', accent: '--accent', onAccent: '--on-accent' };
  for (const k in m) r.setProperty(m[k], colors[k]);
  r.setProperty('color-scheme', ((0.299 * _rgb(colors.bg)[0] + 0.587 * _rgb(colors.bg)[1] + 0.114 * _rgb(colors.bg)[2]) / 255) < 0.45 ? 'dark' : 'light');
  ACC_P.forEach((p) => r.setProperty(`--accent-a${p}`, _a(colors.accent, p))); SUR_P.forEach((p) => r.setProperty(`--surface-a${p}`, _a(colors.surface, p)));
  r.setProperty('--accent-2', _mix(colors.accent, colors.text, 0.78)); r.setProperty('--glow2', _mix(colors.accent, '#7B2CFF', 0.6).replace('rgb(', 'rgba(').replace(')', ',0.4)'));
  r.setProperty('--font-head', `'${fonts.heading}'`); r.setProperty('--font-body', `'${fonts.body}'`);
  let l = document.getElementById('dyn-fonts');
  if (!l) { l = document.createElement('link'); l.id = 'dyn-fonts'; l.rel = 'stylesheet'; document.head.appendChild(l); }
  l.href = 'https://fonts.googleapis.com/css2?' + [...new Set([fonts.heading, fonts.body])].map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500`).join('&') + '&display=swap';
}
const Ctx = createContext();
export const useSettings = () => useContext(Ctx);
export const useText = () => { const { s } = useSettings(); return (k) => s.texts[k]; };
export function SettingsProvider({ children }) {
  const [s, setS] = useState(DEFAULTS);
  useEffect(() => {
    supabase.from('site_settings').select('value').eq('key', 'site').maybeSingle().then(({ data }) => { const m = merge(data?.value); setS(m); applyTheme(m); });
  }, []);
  const save = async (next) => {
    const { error } = await supabase.from('site_settings').upsert({ key: 'site', value: next, updated_at: new Date().toISOString() });
    if (!error) { const m = merge(next); setS(m); applyTheme(m); }
    return { error };
  };
  return <Ctx.Provider value={{ s, save }}>{children}</Ctx.Provider>;
}

const P = (name, bg, surface, text, muted, line, accent, onAccent, heading, body) => ({ name, colors: { bg, surface, text, muted, line, accent, onAccent }, fonts: { heading, body } });
export const PRESETS = [
  P('Royal Indigo', '#F3F4FB', '#FFFFFF', '#1E2145', '#6B6F9A', '#E1E3F2', '#4E5BD6', '#FFFFFF', 'Poppins', 'Inter'),
  P('Emerald Fresh', '#F0F8F4', '#FFFFFF', '#0B2E22', '#5B8A78', '#D3EADF', '#0F9D6E', '#FFFFFF', 'Outfit', 'Inter'),
  P('Sunset Coral', '#FFF5F0', '#FFFFFF', '#3A1A14', '#A06A5B', '#F5DDD3', '#F2613F', '#FFFFFF', 'Playfair Display', 'DM Sans'),
  P('Ocean Breeze', '#EEF6FB', '#FFFFFF', '#0C2A40', '#5E8AA8', '#D2E5F1', '#1688D6', '#FFFFFF', 'Sora', 'Inter'),
  P('Rose Gold', '#FBF1F0', '#FFFAF9', '#3B2326', '#A27C80', '#F0D9D8', '#C9788A', '#FFFFFF', 'Cormorant Garamond', 'Work Sans'),
  P('Golden Hour', '#FFF9EC', '#FFFFFF', '#3A2C0B', '#9A8445', '#F1E4BE', '#E3A008', '#FFFFFF', 'Fraunces', 'Inter'),
  P('Lavender Dream', '#F6F2FF', '#FFFFFF', '#241A45', '#8574B5', '#E3DAF7', '#7C4DFF', '#FFFFFF', 'Outfit', 'Nunito'),
  P('Berry Pop', '#FFF1F6', '#FFFFFF', '#3D1230', '#A5688F', '#F7D6E6', '#D81B7A', '#FFFFFF', 'Poppins', 'DM Sans'),
  P('Pure Minimal', '#FFFFFF', '#FAFAFA', '#111111', '#6F6F6F', '#E8E8E8', '#111111', '#FFFFFF', 'Space Grotesk', 'Inter'),
  P('Midnight Navy', '#0B1220', '#131C30', '#E6ECF8', '#7C8BAA', '#25324F', '#4C8DFF', '#FFFFFF', 'Space Grotesk', 'Inter'),
  P('Charcoal Gold', '#121212', '#1C1C1C', '#F2EDE3', '#A39B88', '#2E2E2E', '#D4AF37', '#121212', 'Playfair Display', 'Inter'),
  P('Forest Night', '#0E1A14', '#16271E', '#DDE8DF', '#7FA08A', '#25382D', '#3FCB7E', '#08130D', 'Jost', 'Inter')
];
