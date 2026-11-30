\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts = on;
set local time zone 'UTC';

do $$
begin
  execute format('create table if not exists realtime.%I partition of realtime.messages for values from (%L) to (%L)',
    'messages_' || to_char(current_date,'YYYY_MM_DD'), current_date, current_date + 1);
end;
$$;

create temp table deletion_fixture (id uuid primary key, target boolean not null);
insert into deletion_fixture values (gen_random_uuid(),true), (gen_random_uuid(),false);
insert into auth.users (id) select id from deletion_fixture;
create temp table session_fixture (id uuid primary key, user_id uuid not null);
insert into session_fixture select gen_random_uuid(), id from deletion_fixture;
insert into session_fixture select gen_random_uuid(), id from deletion_fixture where target;
insert into auth.sessions(id,user_id) select id,user_id from session_fixture;
grant select on deletion_fixture to paws_app;
grant select on session_fixture to paws_app;
insert into laundro_cafe.visits(visitor_id,visited_on,locale) select id,current_date,'en' from deletion_fixture;
insert into realtime.messages(topic,extension,event,private,payload)
select 'laundromat:room','broadcast','chat',true,jsonb_build_object('userId',id) from deletion_fixture;

alter table realtime.messages alter column inserted_at set default now(), alter column updated_at set default now();
set local role paws_app;
insert into paws.cats(user_id,look,voice) select id,'{}','{}' from deletion_fixture;
insert into paws.chat_messages(user_id,room_id) select id,'test-room' from deletion_fixture;
insert into paws.room_joins(user_id) select id from deletion_fixture;
insert into paws.room_members(user_id,room_id,role) select id,'test-room','player' from deletion_fixture;
select paws.broadcast_chat('test-room',jsonb_build_object('userId',id,'text','fixture','id',id)) from deletion_fixture where target;
reset role;
alter table realtime.messages
  alter column inserted_at set default timezone('utc', clock_timestamp()),
  alter column updated_at set default timezone('utc', clock_timestamp());
set local role paws_app;
select paws.broadcast_chat('test-room',jsonb_build_object('userId',id,'text','fixture','id',id)) from deletion_fixture where not target;
reset role;

create function pg_temp.reject_chat_fixture() returns trigger language plpgsql as $$
begin
  raise exception 'Fixture rejected the Realtime insert';
end;
$$;
create trigger reject_chat_fixture before insert on realtime.messages
  for each row when (new.topic='paws:chat:test-room')
  execute function pg_temp.reject_chat_fixture();
set local role paws_app;
do $$
begin
  begin
    perform paws.broadcast_chat('test-room',jsonb_build_object('userId',id,'text','fixture','id',id)) from deletion_fixture where target;
  exception when raise_exception then
    if sqlerrm = 'Paws chat broadcast was not stored' then return; end if;
    raise;
  end;
  raise exception 'Chat returned success after Realtime suppressed its insert error';
end;
$$;
reset role;
drop trigger reject_chat_fixture on realtime.messages;

do $$
begin
  assert (select count(*) from realtime.messages m join deletion_fixture f on m.payload->>'userId'=f.id::text
    where m.topic='paws:chat:test-room' and m.event='chat' and m.private and m.extension='broadcast'
      and m.payload->>'id'=f.id::text and m.payload ? 'broadcastId') = 2,
    'Expected two private Paws chat broadcasts';
  assert (select bool_and((m.inserted_at = transaction_timestamp()::timestamp) = f.target)
    from realtime.messages m join deletion_fixture f on m.payload->>'userId'=f.id::text
    where m.topic='paws:chat:test-room'), 'Exercise transaction and wall-clock timestamp defaults';
  assert (select array_agg(relname::text order by relname) from pg_class
    where relnamespace='paws'::regnamespace and relkind in ('r','p')) =
    array['cats','chat_messages','revoked_sessions','room_joins','room_members'], 'Audit the new Paws table before account deletion';
  assert not exists (select from pg_roles r where rolname in
    ('anon','authenticated','service_role','portfolio_app','command_center_app','laundro_cafe_app')
    and (has_function_privilege(r.oid,'paws.delete_account_content(uuid)','EXECUTE')
      or has_function_privilege(r.oid,'paws.is_session_revoked(uuid, uuid)','EXECUTE')
      or has_function_privilege(r.oid,'paws.lock_account(uuid)','EXECUTE'))), 'Account and session function ACLs';
end;
$$;

set local role paws_app;
select paws.delete_account_content(id) from deletion_fixture where target;
select paws.delete_account_content(id) from deletion_fixture where target;
do $$
begin
  assert (select bool_and(paws.is_session_revoked(s.user_id, s.id) = f.target)
    from session_fixture s join deletion_fixture f on s.user_id=f.id), 'Revoke only the deleted account sessions';
end;
$$;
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
  assert (select count(*) from auth.sessions s join session_fixture f using(id,user_id))=3, 'Shared Auth sessions';
  assert (select count(*) from paws.revoked_sessions r join session_fixture f
    on r.fingerprint = sha256(uuid_send(f.id)))=2, 'Retained session fingerprints';
  assert (select count(*) from laundro_cafe.visits v join deletion_fixture f on f.id=v.visitor_id)=2, 'Laundro visits';
  assert (select count(*) from realtime.messages m join deletion_fixture f on m.payload->>'userId'=f.id::text
    where m.topic='laundromat:room')=2, 'Other app chat';
  assert not exists (select from realtime.messages where topic='paws:chat:test-room' and payload->>'userId'=deleted::text),
    'Deleted user chat';
  assert exists (select from realtime.messages where topic='paws:chat:test-room' and payload->>'userId'=kept::text),
    'Other user chat';
end;
$$;

insert into auth.sessions(id,user_id) select gen_random_uuid(),id from deletion_fixture where target
  returning id as new_session,user_id as member \gset
set local role paws_app;
insert into paws.room_members(room_id,user_id,role)
select 'test-room',:'member','player' where not paws.is_session_revoked(:'member', :'new_session');
reset role;
select set_config('request.jwt.claims',jsonb_build_object('sub',:'member','session_id',id)::text,true)
  from session_fixture where user_id=:'member' limit 1;
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room') is null,'Old JWT cannot use the new room membership';
end;
$$;
reset role;
select set_config('request.jwt.claims',jsonb_build_object('sub',:'member','session_id',:'new_session')::text,true);
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room') = 'player','New JWT can use the new room membership';
end;
$$;
rollback;
