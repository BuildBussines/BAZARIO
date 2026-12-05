-- BAZARIO schema. Run in Supabase SQL editor.
create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  owner_name text,
  name text not null,
  description text,
  category text not null default 'Other',
  address text,
  created_at timestamptz default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  title text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  created_at timestamptz default now()
);
create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  stars int not null check (stars between 1 and 5),
  created_at timestamptz default now()
);
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  author_name text not null default 'Guest',
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz default now()
);
alter table shops enable row level security;
alter table products enable row level security;
alter table ratings enable row level security;
alter table comments enable row level security;

create policy "shops read" on shops for select using (true);
create policy "shops insert own" on shops for insert to authenticated with check (auth.uid() = owner_id);
create policy "shops update own" on shops for update to authenticated using (auth.uid() = owner_id);
create policy "shops delete own" on shops for delete to authenticated using (auth.uid() = owner_id);

create policy "products read" on products for select using (true);
create policy "products write own" on products for all to authenticated
  using (exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()));

create policy "ratings read" on ratings for select using (true);
create policy "ratings submit" on ratings for insert with check (true);
create policy "comments read" on comments for select using (true);
create policy "comments submit" on comments for insert with check (true);

insert into storage.buckets (id, name, public) values ('product-images','product-images',true) on conflict do nothing;
create policy "images read" on storage.objects for select using (bucket_id = 'product-images');
create policy "images upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "images delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- Table privileges for the API roles (RLS still decides which rows are allowed)
grant usage on schema public to anon, authenticated;
grant select on shops, products, ratings, comments to anon, authenticated;
grant insert on ratings, comments to anon, authenticated;
grant insert, update, delete on shops, products to authenticated;

-- BAZARIO admin + site settings. Run once in Supabase SQL Editor.
create or replace function public.is_admin() returns boolean language sql stable as $$
  select coalesce(auth.jwt()->>'email','') = 'cmstrades5@gmail.com'
     and coalesce((auth.jwt()->'user_metadata'->>'email_verified')::boolean, false)
$$;
create table if not exists public.site_settings (
  key text primary key, value jsonb not null default '{}', updated_at timestamptz default now());
alter table public.site_settings enable row level security;
create policy "settings read" on public.site_settings for select using (true);
create policy "settings admin write" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all shops" on public.shops for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete comments" on public.comments for delete to authenticated using (public.is_admin());
create policy "admin delete ratings" on public.ratings for delete to authenticated using (public.is_admin());
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant delete on public.comments, public.ratings to authenticated;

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

-- BAZARIO v4 update. Run once in Supabase SQL Editor.
alter table public.products add column if not exists features text[] default '{}';
alter table public.ratings add column if not exists product_id uuid references public.products(id) on delete cascade;
alter table public.comments add column if not exists product_id uuid references public.products(id) on delete cascade;

-- BAZARIO v5. Run once in Supabase SQL Editor.
alter table public.shops add column if not exists country text;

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

-- Seller dashboard: let a shop owner count who saved their shop
create policy "fav owner count" on public.favorites for select to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));

-- Two site owners/admins: cmstrades5@gmail.com and bazariosupports@gmail.com
create or replace function public.is_admin() returns boolean language sql stable as $$
  select lower(coalesce(auth.jwt()->>'email','')) in ('cmstrades5@gmail.com','bazariosupports@gmail.com')
     and coalesce((auth.jwt()->'user_metadata'->>'email_verified')::boolean, false)
$$;
