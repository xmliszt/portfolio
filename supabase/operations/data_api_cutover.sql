begin;

revoke all on all tables in schema portfolio, laundro_cafe, paws, command_center from public, anon, authenticated, service_role;
revoke all on all sequences in schema portfolio, laundro_cafe, paws, command_center from public, anon, authenticated, service_role;
revoke all on all functions in schema portfolio, laundro_cafe, paws, command_center from public, anon, authenticated, service_role;
revoke all on schema portfolio, laundro_cafe, paws, command_center from public, anon, authenticated, service_role;

alter default privileges for role postgres in schema portfolio, laundro_cafe, paws, command_center
  revoke all on tables from service_role;
alter default privileges for role postgres in schema portfolio, laundro_cafe, paws, command_center
  revoke all on sequences from service_role;
alter default privileges for role postgres in schema portfolio, laundro_cafe, paws, command_center
  revoke all on functions from service_role;

grant usage on schema paws to authenticated;
grant execute on function paws.room_role(text) to authenticated;

do $$
declare
  api_role text;
  table_privileges text := case
    when current_setting('server_version_num')::integer >= 170000 then 'DELETE, TRUNCATE, TRIGGER, MAINTAIN'
    else 'DELETE, TRUNCATE, TRIGGER'
  end;
begin
  foreach api_role in array array['anon', 'authenticated', 'service_role'] loop
    if exists (
      select from pg_namespace n
      where n.nspname in ('portfolio', 'laundro_cafe', 'paws', 'command_center')
        and (has_schema_privilege(api_role,n.oid,'CREATE') or
          has_schema_privilege(api_role,n.oid,'USAGE') <> (api_role = 'authenticated' and n.nspname = 'paws'))
    ) or exists (
      select from pg_default_acl d
      cross join lateral aclexplode(d.defaclacl) a
      where exists (
        select from pg_namespace n
        where n.nspname in ('portfolio','laundro_cafe','paws','command_center')
          and (d.defaclnamespace = n.oid or
            (d.defaclnamespace = 0 and has_schema_privilege(d.defaclrole,n.oid,'CREATE')))
      )
        and d.defaclobjtype in ('r','S','f')
        and a.grantee = api_role::regrole
    ) or exists (
      select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname in ('portfolio', 'laundro_cafe', 'paws', 'command_center')
        and c.relkind in ('r','p','v','m','f')
        and (has_any_column_privilege(api_role, c.oid, 'SELECT, INSERT, UPDATE, REFERENCES')
          or has_table_privilege(api_role, c.oid, table_privileges))
    ) or exists (
      select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname in ('portfolio', 'laundro_cafe', 'paws', 'command_center')
        and case when c.relkind = 'S' then has_sequence_privilege(api_role,c.oid,'SELECT, USAGE, UPDATE')
        else false end
    ) or exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname in ('portfolio', 'laundro_cafe', 'paws', 'command_center')
        and has_function_privilege(api_role, p.oid, 'EXECUTE')
        and not (api_role = 'authenticated' and p.oid = 'paws.room_role(text)'::regprocedure)
    ) then
      raise exception 'App object grants remain for %', api_role;
    end if;
  end loop;
end;
$$;

commit;
