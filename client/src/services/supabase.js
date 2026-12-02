import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
export const CATEGORIES = ['Bakery', 'Fashion', 'Handicrafts', 'Beauty', 'Food', 'Home Decor', 'Jewellery', 'Other'];
