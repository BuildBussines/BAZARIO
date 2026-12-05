-- Seller dashboard: let a shop owner count who saved their shop
create policy "fav owner count" on public.favorites for select to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
