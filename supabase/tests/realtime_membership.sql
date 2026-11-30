\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts = on;

insert into auth.users(id) values (gen_random_uuid()) returning id as member \gset
insert into auth.users(id) values (gen_random_uuid()) returning id as other_member \gset
insert into auth.sessions(id,user_id) values (gen_random_uuid(),:'other_member') returning id as other_session \gset
insert into auth.sessions(id,user_id) values (gen_random_uuid(),:'member') returning id as member_session \gset
insert into paws.room_members(room_id,user_id,role) values ('test-room',:'member','watcher');
select set_config('request.jwt.claim.sub',:'member',true);
select set_config('request.jwt.claims',jsonb_build_object('sub',:'member','session_id',:'other_session')::text,true);
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room') is null,'Session belongs to another user';
end;
$$;
reset role;
select set_config('request.jwt.claims',jsonb_build_object('sub',:'member','session_id',:'member_session')::text,true);
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room')='watcher','Current watcher';
  assert paws.room_role('paws:room:other-room') is null,'Other room';
  assert paws.room_role('laundromat:room') is null,'Laundro topic';
end;
$$;
reset role;
update auth.sessions set not_after=statement_timestamp() where id=:'member_session';
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room') is null,'Expired Auth session';
end;
$$;
reset role;
update auth.sessions set not_after=statement_timestamp()+interval '1 hour' where id=:'member_session';
update paws.room_members set last_seen_at=now()-interval '91 seconds' where user_id=:'member';
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room') is null,'Expired membership';
end;
$$;
reset role;
update paws.room_members set last_seen_at=now() where user_id=:'member';
delete from auth.sessions where id=:'member_session';
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room') is null,'Previously verified claims with a missing session';
end;
$$;
rollback;
