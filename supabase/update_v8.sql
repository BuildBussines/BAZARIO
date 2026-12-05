-- Two site owners/admins: cmstrades5@gmail.com and bazariosupports@gmail.com
create or replace function public.is_admin() returns boolean language sql stable as $$
  select lower(coalesce(auth.jwt()->>'email','')) in ('cmstrades5@gmail.com','bazariosupports@gmail.com')
     and coalesce((auth.jwt()->'user_metadata'->>'email_verified')::boolean, false)
$$;
