-- BAZARIO v4 update. Run once in Supabase SQL Editor.
alter table public.products add column if not exists features text[] default '{}';
alter table public.ratings add column if not exists product_id uuid references public.products(id) on delete cascade;
alter table public.comments add column if not exists product_id uuid references public.products(id) on delete cascade;
