-- BAZARIO v3 update. Run once in Supabase SQL Editor.
alter table public.products add column if not exists images text[] default '{}';
alter table public.shops add column if not exists contact_phone text;
alter table public.shops add column if not exists contact_email text;
drop policy if exists "ratings submit" on public.ratings;
drop policy if exists "comments submit" on public.comments;
create policy "ratings submit not owner" on public.ratings for insert
  with check (not exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy "comments submit not owner" on public.comments for insert
  with check (not exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
