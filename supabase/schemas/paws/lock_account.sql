create function paws.lock_account(user_id uuid)
returns void
language sql volatile strict security invoker
set search_path = ''
as $$
  select pg_advisory_xact_lock(hashtextextended('paws.account:' || $1::text, 0));
$$;

revoke all on function paws.lock_account(uuid) from public, anon, authenticated, service_role;
grant execute on function paws.lock_account(uuid) to paws_app;
