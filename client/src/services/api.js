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
export const imagesOf = (p) => (p?.images?.length ? p.images : p?.image_url ? [p.image_url] : []);
const upload = async (uid, files) => {
  const urls = [];
  for (const file of files) {
    const path = `${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const up = await supabase.storage.from('product-images').upload(path, file);
    if (up.error) throw up.error;
    urls.push(supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl);
  }
  return urls;
};
export const saveProduct = async (shopId, uid, { id, title, description, price, keep = [], files = [] }) => {
  const images = [...keep, ...(await upload(uid, files))];
  const row = { title, description, price, images, image_url: images[0] || null };
  const { error } = id ? await supabase.from('products').update(row).eq('id', id) : await supabase.from('products').insert({ ...row, shop_id: shopId });
  if (error) throw error;
};
export const updateShop = (id, row) => supabase.from('shops').update(row).eq('id', id);
export const deleteProduct = (id) => supabase.from('products').delete().eq('id', id);
export const submitFeedback = async (shopId, { stars, name, body }) => {
  if (stars) { const { error } = await supabase.from('ratings').insert({ shop_id: shopId, stars }); if (error) return { error }; }
  if (body) { const { error } = await supabase.from('comments').insert({ shop_id: shopId, author_name: name || 'Guest', body }); if (error) return { error }; }
  return {};
};
export const deleteShop = (id) => supabase.from('shops').delete().eq('id', id);
export const deleteComment = (id) => supabase.from('comments').delete().eq('id', id);
