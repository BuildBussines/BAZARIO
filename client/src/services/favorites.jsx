import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabase';
const Ctx = createContext();
export const useFavorites = () => useContext(Ctx);
export function FavoritesProvider({ session, children }) {
  const [ids, setIds] = useState(new Set()); const nav = useNavigate(); const uid = session?.user.id;
  useEffect(() => {
    if (!uid) { setIds(new Set()); return; }
    supabase.from('favorites').select('shop_id').then(({ data }) => setIds(new Set((data || []).map((r) => r.shop_id))));
  }, [uid]);
  const toggle = async (shopId) => {
    if (!uid) return nav('/auth');
    const has = ids.has(shopId); const next = new Set(ids); has ? next.delete(shopId) : next.add(shopId); setIds(next);
    const { error } = has ? await supabase.from('favorites').delete().eq('shop_id', shopId).eq('user_id', uid) : await supabase.from('favorites').insert({ shop_id: shopId, user_id: uid });
    if (error) setIds(ids);
  };
  return <Ctx.Provider value={{ ids, toggle }}>{children}</Ctx.Provider>;
}
