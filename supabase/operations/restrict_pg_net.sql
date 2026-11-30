begin;

revoke usage on schema net from public;

do $$
begin
  if exists (
    select 1 from pg_namespace n,
      lateral aclexplode(coalesce(n.nspacl, acldefault('n', n.nspowner))) a
    where n.nspname = 'net' and a.grantee = 0 and a.privilege_type = 'USAGE'
  ) then
    raise exception 'The pg_net schema owner must revoke PUBLIC USAGE on net';
  end if;
end;
$$;

commit;
