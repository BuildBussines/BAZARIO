-- BAZARIO v6. Run once in Supabase SQL Editor.
alter table public.products add column if not exists discount_percent int not null default 0 check (discount_percent between 0 and 99);
create table if not exists public.favorites (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  shop_id uuid not null references public.shops(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, shop_id));
alter table public.favorites enable row level security;
create policy "fav read own" on public.favorites for select to authenticated using (user_id = auth.uid());
create policy "fav add own" on public.favorites for insert to authenticated with check (user_id = auth.uid());
create policy "fav delete own" on public.favorites for delete to authenticated using (user_id = auth.uid());
grant select, insert, delete on public.favorites to authenticated;
