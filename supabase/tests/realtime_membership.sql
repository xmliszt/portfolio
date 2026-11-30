\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts = on;

insert into auth.users(id) values (gen_random_uuid()) returning id as member \gset
insert into paws.room_members(room_id,user_id,role) values ('test-room',:'member','watcher');
select set_config('request.jwt.claim.sub',:'member',true);
select set_config('request.jwt.claims',jsonb_build_object('sub',:'member','session_id',gen_random_uuid())::text,true);
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room')='watcher','Current watcher';
  assert paws.room_role('paws:room:other-room') is null,'Other room';
  assert paws.room_role('laundromat:room') is null,'Laundro topic';
end;
$$;
reset role;
update paws.room_members set last_seen_at=now()-interval '91 seconds' where user_id=:'member';
set local role authenticated;
do $$
begin
  assert paws.room_role('paws:room:test-room') is null,'Expired membership';
end;
$$;
reset role;
rollback;
