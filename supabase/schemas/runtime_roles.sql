create role portfolio_app login noinherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
create role laundro_cafe_app login noinherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
create role paws_app login noinherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
create role command_center_app login noinherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls;

do $$
declare
  runtime_role text;
begin
  foreach runtime_role in array array['portfolio_app', 'laundro_cafe_app', 'paws_app', 'command_center_app'] loop
    if has_schema_privilege(runtime_role, to_regnamespace('net'), 'usage') then
      raise exception 'Before enabling %, restrict pg_net access using supabase/operations/restrict_pg_net.sql', runtime_role;
    end if;
  end loop;
end;
$$;
