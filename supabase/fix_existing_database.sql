-- Run this ONCE in the Supabase SQL editor if you already ran the old schema.sql
alter table public.shops add column if not exists address text;
alter table public.shops drop column if exists latitude;
alter table public.shops drop column if exists longitude;
grant usage on schema public to anon, authenticated;
grant select on public.shops, public.products, public.ratings, public.comments to anon, authenticated;
grant insert on public.ratings, public.comments to anon, authenticated;
grant insert, update, delete on public.shops, public.products to authenticated;
