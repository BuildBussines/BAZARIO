import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
export const ADMIN_EMAIL = 'cmstrades5@gmail.com';
export const FONTS = ['Inter', 'Jost', 'Poppins', 'Montserrat', 'Playfair Display', 'Lora', 'Raleway', 'DM Sans', 'Nunito', 'Open Sans', 'Roboto', 'Cormorant Garamond', 'Space Grotesk', 'Outfit', 'Manrope', 'Quicksand', 'Josefin Sans', 'Work Sans', 'Rubik', 'Sora', 'Urbanist', 'Lexend', 'Fraunces'];
export const DEFAULTS = {
  colors: { bg: '#F4F5EE', surface: '#FFFFFF', text: '#0F1F17', muted: '#6B7F67', line: '#DDE0D0', accent: '#3E5A3F', onAccent: '#FFFFFF' },
  fonts: { heading: 'Jost', body: 'Inter' },
  texts: {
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
  paint: { on: true, color: '#3E5A3F', concentration: 42, speed: 24, style: 0 }
};
const merge = (v = {}) => ({ ...DEFAULTS, ...v, colors: { ...DEFAULTS.colors, ...v.colors }, fonts: { ...DEFAULTS.fonts, ...v.fonts }, texts: { ...DEFAULTS.texts, ...v.texts }, presets: v.presets ?? [], paint: { ...DEFAULTS.paint, ...v.paint } });
export function applyTheme({ colors, fonts, paint = DEFAULTS.paint }) {
  const r = document.documentElement.style;
  r.setProperty('--paint-color', paint.color); r.setProperty('--paint-alpha', String(Math.pow(paint.concentration / 100, 0.7) * 0.9)); r.setProperty('--paint-speed', `${paint.speed}s`); r.setProperty('--paint-style', String(paint.style ?? 0));
  document.documentElement.dataset.paint = paint.on ? 'on' : 'off';
  const m = { bg: '--bg', surface: '--surface', text: '--text', muted: '--muted', line: '--line', accent: '--accent', onAccent: '--on-accent' };
  for (const k in m) r.setProperty(m[k], colors[k]);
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
  P('Sage Light', '#F4F5EE', '#FFFFFF', '#0F1F17', '#6B7F67', '#DDE0D0', '#3E5A3F', '#FFFFFF', 'Jost', 'Inter'),
  P('Blush Rose', '#FBF3F1', '#FFFFFF', '#3A1F2B', '#9A7480', '#EBD6D3', '#B4577A', '#FFFFFF', 'Playfair Display', 'DM Sans'),
  P('Ocean Mist', '#F0F5F8', '#FFFFFF', '#10263A', '#5F7C93', '#D5E1EA', '#2B6C99', '#FFFFFF', 'Outfit', 'Inter'),
  P('Sand & Clay', '#F7F1E8', '#FFFDF9', '#3B2A1F', '#8C7660', '#E6DAC8', '#B5693C', '#FFFFFF', 'Cormorant Garamond', 'Work Sans'),
  P('Lavender', '#F5F2FA', '#FFFFFF', '#231B3A', '#7C6F9B', '#DFD8EE', '#6B4FA3', '#FFFFFF', 'Sora', 'Nunito'),
  P('Mono Charcoal', '#F5F5F5', '#FFFFFF', '#111111', '#777777', '#E2E2E2', '#111111', '#FFFFFF', 'Space Grotesk', 'Inter'),
  P('Midnight Forest', '#0F1F17', '#1E3A2E', '#C7CBB8', '#6B7F67', '#3D4337', '#C7CBB8', '#0F1F17', 'Jost', 'Inter')
];
