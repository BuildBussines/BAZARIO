import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
export const ADMIN_EMAIL = 'cmstrades5@gmail.com';
export const FONTS = ['Inter', 'Jost', 'Poppins', 'Montserrat', 'Playfair Display', 'Lora', 'Raleway', 'DM Sans'];
export const DEFAULTS = {
  colors: { bg: '#F4F5EE', surface: '#FFFFFF', text: '#0F1F17', muted: '#6B7F67', line: '#DDE0D0', accent: '#3E5A3F', onAccent: '#FFFFFF' },
  fonts: { heading: 'Jost', body: 'Inter' },
  texts: {
    heroTitle: 'Made by women.\nFound here.',
    heroSub: 'Discover independent shops run by women entrepreneurs — one beautiful page at a time.',
    searchPlaceholder: 'Search shops…',
    createShopTitle: 'Create your shop',
    createShopIntro: 'Tell buyers who you are and where to find you.',
    loginTitle: 'Welcome back', signupTitle: 'Open your shop',
    footerTagline: 'A marketplace built to empower women entrepreneurs.',
    credits: 'Crafted with care for women entrepreneurs · Powered by React & Supabase'
  },
  quotes: ['Her shop is her story — every sale is a new chapter.', 'Small businesses build strong communities.', 'Dream it, craft it, sell it.', 'When a woman earns, a family rises.', 'Your hands made it. Your name earned it.'],
  quoteEvery: 30
};
const merge = (v = {}) => ({ ...DEFAULTS, ...v, colors: { ...DEFAULTS.colors, ...v.colors }, fonts: { ...DEFAULTS.fonts, ...v.fonts }, texts: { ...DEFAULTS.texts, ...v.texts }, quotes: v.quotes ?? DEFAULTS.quotes });
export function applyTheme({ colors, fonts }) {
  const r = document.documentElement.style;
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
