import { useEffect, useState } from 'react';
import { supabase } from './supabase';
export function useSession() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}
let loader;
export function loadMaps() {
  if (window.google?.maps) return Promise.resolve(window.google);
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!key) return Promise.reject(new Error('Add VITE_GOOGLE_MAPS_API_KEY to .env to show the map'));
  loader ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}`;
    s.async = true; s.onload = () => res(window.google); s.onerror = rej;
    document.head.appendChild(s);
  });
  return loader;
}
