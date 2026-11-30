begin;

revoke all on all tables in schema portfolio, laundro_cafe, paws, command_center from public, anon, authenticated;
revoke all on all sequences in schema portfolio, laundro_cafe, paws, command_center from public, anon, authenticated;
revoke all on all functions in schema portfolio, laundro_cafe, paws, command_center from public, anon, authenticated;
revoke usage on schema portfolio, laundro_cafe, paws, command_center from public, anon, authenticated;

grant usage on schema paws to authenticated;
grant execute on function paws.room_role(text) to authenticated;

do $$
declare
  api_role text;
begin
  foreach api_role in array array['anon', 'authenticated'] loop
    if exists (
      select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname in ('portfolio', 'laundro_cafe', 'paws', 'command_center')
        and c.relkind in ('r','p','v','m','f')
        and (has_any_column_privilege(api_role, c.oid, 'SELECT, INSERT, UPDATE, REFERENCES')
          or has_table_privilege(api_role, c.oid, 'DELETE, TRUNCATE, TRIGGER'))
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
