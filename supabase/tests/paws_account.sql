\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts = on;

create temp table deletion_fixture (id uuid primary key, target boolean not null);
insert into deletion_fixture values (gen_random_uuid(),true), (gen_random_uuid(),false);
insert into auth.users (id) select id from deletion_fixture;
grant select on deletion_fixture to paws_app;
insert into laundro_cafe.visits(visitor_id,visited_on,locale) select id,current_date,'en' from deletion_fixture;
insert into realtime.messages(topic,extension,event,private,payload)
select 'laundromat:room','broadcast','chat',true,jsonb_build_object('userId',id) from deletion_fixture;

set local role paws_app;
insert into paws.cats(user_id,look,voice) select id,'{}','{}' from deletion_fixture;
insert into paws.chat_messages(user_id,room_id) select id,'test-room' from deletion_fixture;
insert into paws.room_joins(user_id) select id from deletion_fixture;
insert into paws.room_members(user_id,room_id,role) select id,'test-room','player' from deletion_fixture;
select paws.broadcast_chat('test-room',jsonb_build_object('userId',id,'text','fixture')) from deletion_fixture;
reset role;

do $$
begin
  assert (select count(*) from realtime.messages m join deletion_fixture f on m.payload->>'userId'=f.id::text
    where m.topic='paws:chat:test-room' and m.event='chat' and m.private and m.extension='broadcast') = 2,
    'Expected two private Paws chat broadcasts';
  assert (select array_agg(relname::text order by relname) from pg_class
    where relnamespace='paws'::regnamespace and relkind in ('r','p')) =
    array['cats','chat_messages','room_joins','room_members'], 'Audit the new Paws table before account deletion';
  assert not exists (select from pg_roles r where rolname in
    ('anon','authenticated','service_role','portfolio_app','command_center_app','laundro_cafe_app')
    and has_function_privilege(r.oid,'paws.delete_account_content(uuid)','EXECUTE')), 'Account deletion ACL';
end;
$$;

set local role paws_app;
select paws.delete_account_content(id) from deletion_fixture where target;
select paws.delete_account_content(id) from deletion_fixture where target;
reset role;

do $$
declare
  relation regclass;
  deleted uuid := (select id from deletion_fixture where target);
  kept uuid := (select id from deletion_fixture where not target);
  deleted_count integer;
  kept_count integer;
begin
  foreach relation in array array['paws.cats'::regclass,'paws.room_joins'::regclass,
    'paws.room_members'::regclass,'paws.chat_messages'::regclass] loop
    execute format('select count(*) filter (where user_id=$1), count(*) filter (where user_id=$2) from %s',relation)
      into deleted_count,kept_count using deleted,kept;
    assert deleted_count = 0 and kept_count = 1, relation::text;
  end loop;
  assert (select count(*) from auth.users join deletion_fixture using(id))=2, 'Shared Auth accounts';
  assert (select count(*) from laundro_cafe.visits v join deletion_fixture f on f.id=v.visitor_id)=2, 'Laundro visits';
  assert (select count(*) from realtime.messages m join deletion_fixture f on m.payload->>'userId'=f.id::text
    where m.topic='laundromat:room')=2, 'Other app chat';
  assert not exists (select from realtime.messages where topic='paws:chat:test-room' and payload->>'userId'=deleted::text),
    'Deleted user chat';
  assert exists (select from realtime.messages where topic='paws:chat:test-room' and payload->>'userId'=kept::text),
    'Other user chat';
end;
$$;

rollback;
