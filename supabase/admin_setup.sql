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
