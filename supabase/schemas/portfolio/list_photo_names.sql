create function portfolio.list_photo_names()
returns table (id uuid, name text)
language sql stable security definer
set search_path = ''
as $$
  select o.id, o.name
  from storage.objects o
  where o.bucket_id = 'photos' and o.name not like '%/%'
  order by o.name
  limit 100;
$$;

revoke all on function portfolio.list_photo_names() from public, anon, authenticated, service_role;
grant execute on function portfolio.list_photo_names() to portfolio_app;
