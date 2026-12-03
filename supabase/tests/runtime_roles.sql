\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts = on;

do $$
declare
  app text;
  target text;
  role_name text;
  relation regclass;
  schemas text[] := array['portfolio','laundro_cafe','paws','command_center'];
begin
  foreach app in array schemas loop
    role_name := app || '_app';
    assert exists (select from pg_roles where rolname = role_name and rolcanlogin
      and not (rolsuper or rolinherit or rolcreaterole or rolcreatedb or rolreplication or rolbypassrls)), role_name;
    assert not exists (select from pg_auth_members where member = role_name::regrole), role_name || ' memberships';
    assert not exists (
      select from pg_namespace n where n.nspname in ('auth','storage','realtime','vault','cron','net')
      and has_schema_privilege(role_name, n.oid, 'USAGE')
    ), role_name || ' shared schema access';
    assert not has_schema_privilege(role_name, 'public', 'CREATE'), role_name || ' public schema creation';
    assert not exists (
      select from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where p.prosecdef and has_schema_privilege(role_name,n.oid,'USAGE')
        and has_function_privilege(role_name,p.oid,'EXECUTE')
        and p.oid not in ('portfolio.list_photo_names()'::regprocedure,
          'paws.broadcast_chat(text,jsonb)'::regprocedure, 'paws.delete_chat_broadcasts(uuid)'::regprocedure,
          'paws.is_session_revoked(uuid, uuid)'::regprocedure, 'paws.delete_account_content(uuid)'::regprocedure)
    ), role_name || ' unexpected SECURITY DEFINER access';
    foreach target in array schemas loop
      assert has_schema_privilege(role_name, target, 'USAGE') = (app = target), role_name || ' -> ' || target;
      assert not has_schema_privilege(role_name,target,'CREATE'), role_name || ' schema creation';
      for relation in select c.oid::regclass from pg_class c
        where c.relnamespace = target::regnamespace and c.relkind in ('r','p') loop
        assert not has_table_privilege(role_name,relation,'TRUNCATE, REFERENCES, TRIGGER'), relation::text;
        if app = target and relation <> 'paws.revoked_sessions'::regclass then
          execute format('set local role %I',role_name);
          assert row_security_active(relation), role_name || ' RLS ' || relation;
          execute format('select * from %s limit 0',relation);
          reset role;
        else
          assert not has_any_column_privilege(role_name,relation,'SELECT, INSERT, UPDATE, REFERENCES'), relation::text;
          assert not has_table_privilege(role_name,relation,'DELETE'), relation::text;
          execute format('set local role %I',role_name);
          begin
            execute format('select * from %s limit 0',relation);
            raise exception '% could read %', role_name, relation;
          exception when insufficient_privilege then null;
          end;
          reset role;
        end if;
      end loop;
      assert not exists (select from pg_class c where c.relnamespace = target::regnamespace
        and case when c.relkind = 'S' then has_sequence_privilege(role_name,c.oid,'SELECT, USAGE, UPDATE')
        else false end), role_name || ' direct sequence access';
      if app <> target then
        assert not exists (select from pg_proc p where p.pronamespace = target::regnamespace
          and has_function_privilege(role_name,p.oid,'EXECUTE')), role_name || ' cross-app function grants';
      end if;
    end loop;
  end loop;
end;
$$;

set local role portfolio_app;
insert into portfolio.post_views(slug,view) values ('runtime-role-fixture',1);
update portfolio.post_views set view = view + 1 where slug = 'runtime-role-fixture';
insert into portfolio.ratings(id,positive_rating) values ('runtime-role-fixture',1);
update portfolio.ratings set positive_rating = 2 where id = 'runtime-role-fixture';
reset role;

set local role laundro_cafe_app;
select laundro_cafe.append_entry(gen_random_uuid(),'fixture',null,'latin',1);
select laundro_cafe.append_doodle(gen_random_uuid(),'{"strokes":[{}]}',2);
select * from laundro_cafe.recommend_book(gen_random_uuid(),'manual',null,'Fixture',null,'Writer',null,null,null,'Fixture note',null)
  \gset
select id from laundro_cafe.latest_visible_book_notes(array[:book_id]::bigint[]);
insert into laundro_cafe.book_note_reports(note_id,visitor_id) values (:note_id,gen_random_uuid());
select laundro_cafe.fulfill_tip('cs_role_fixture',100,repeat('a',64),null,2);
select * from laundro_cafe.spend_tip(repeat('a',64),gen_random_uuid(),'washer');
insert into laundro_cafe.tip_spends(attempt,tip_number,machine_id) values (gen_random_uuid(),null,'washer');
select laundro_cafe.record_visit(gen_random_uuid(),'en',null,null,null);
reset role;

set local role command_center_app;
insert into command_center.posts(platform,project) values ('x','runtime-role-fixture') returning id as post_id \gset
select id from command_center.reschedule_post(:'post_id',now(),'user');
delete from command_center.posts where id = :'post_id';
reset role;

rollback;
