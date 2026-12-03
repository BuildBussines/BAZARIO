import { createContext, useContext, useState } from 'react';
export const COUNTRIES = ['Pakistan', 'India', 'Bangladesh', 'Sri Lanka', 'Nepal', 'Afghanistan', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Turkey', 'United Kingdom', 'United States', 'Canada', 'Australia', 'Malaysia', 'Indonesia', 'Egypt', 'Nigeria', 'South Africa', 'Other'];
const Ctx = createContext();
export const useCountry = () => useContext(Ctx);
export function CountryProvider({ children }) {
  const [country, set] = useState(() => { try { return localStorage.getItem('bz_country') || 'All'; } catch { return 'All'; } });
  const setCountry = (c) => { set(c); try { localStorage.setItem('bz_country', c); } catch {} };
  return <Ctx.Provider value={{ country, setCountry }}>{children}</Ctx.Provider>;
}
