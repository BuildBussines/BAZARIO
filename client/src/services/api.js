import { supabase } from './supabase';
const avg = (r = []) => (r.length ? r.reduce((a, b) => a + b.stars, 0) / r.length : 0);
export const listShops = async () => {
  const { data, error } = await supabase.from('shops').select('*, ratings(stars)').order('created_at', { ascending: false });
  if (error) throw error;
  return data.map((s) => ({ ...s, avg: avg(s.ratings), count: s.ratings.length }));
};
export const getShopBundle = async (id) => {
  const [s, p, r, c] = await Promise.all([
    supabase.from('shops').select('*').eq('id', id).single(),
    supabase.from('products').select('*').eq('shop_id', id).order('created_at', { ascending: false }),
    supabase.from('ratings').select('stars').eq('shop_id', id),
    supabase.from('comments').select('*').eq('shop_id', id).order('created_at', { ascending: false })
  ]);
  if (s.error) throw s.error;
  return { shop: s.data, products: p.data || [], avg: avg(r.data), count: (r.data || []).length, comments: c.data || [] };
};
export const myShop = async (uid) => (await supabase.from('shops').select('*').eq('owner_id', uid).maybeSingle()).data;
export const createShop = (shop) => supabase.from('shops').insert(shop).select().single();
export const addProduct = async (shopId, uid, { title, description, price, file }) => {
  let image_url = null;
  if (file) {
    const path = `${uid}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const up = await supabase.storage.from('product-images').upload(path, file);
    if (up.error) throw up.error;
    image_url = supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
  }
  const { error } = await supabase.from('products').insert({ shop_id: shopId, title, description, price, image_url });
  if (error) throw error;
};
export const deleteProduct = (id) => supabase.from('products').delete().eq('id', id);
export const submitFeedback = async (shopId, { stars, name, body }) => {
  if (stars) await supabase.from('ratings').insert({ shop_id: shopId, stars });
  if (body) await supabase.from('comments').insert({ shop_id: shopId, author_name: name || 'Guest', body });
};
export const deleteShop = (id) => supabase.from('shops').delete().eq('id', id);
export const deleteComment = (id) => supabase.from('comments').delete().eq('id', id);
