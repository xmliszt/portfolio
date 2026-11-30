\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts = on;

insert into storage.buckets(id,name) values ('cc-other-fixture','cc-other-fixture');
insert into storage.objects(bucket_id,name) values
  ('cc-other-fixture','cc-test/other'),('command-center-assets','cc-test/asset');
insert into command_center.storage_worker_session(refresh_token) values ('fixture');
set local role command_center_app;
update command_center.storage_worker_session set access_token='updated', expires_at=now();
do $$
begin
  assert (select access_token='updated' from command_center.storage_worker_session), 'CC session refresh';
  assert not has_table_privilege(current_user,'command_center.storage_worker_session','INSERT,DELETE'), 'CC session bootstrap';
end;
$$;
reset role;

set local role authenticated;
select set_config('request.jwt.claims','{"user_metadata":{"cc_storage_owner":true,"cc_storage_worker":true}}',true);
do $$
begin
  assert not exists (select from storage.objects where name like 'cc-test/%'), 'User-controlled metadata';
end;
$$;
select set_config('request.jwt.claims','{"app_metadata":{"cc_storage_worker":true}}',true);
do $$
begin
  assert (select count(*) from storage.objects where name like 'cc-test/%')=1, 'Worker list';
  begin
    insert into storage.objects(bucket_id,name) values ('command-center-assets','cc-test/worker');
    raise exception 'Worker could upload an asset';
  exception when insufficient_privilege then null;
  end;
  update storage.objects set name='cc-test/write' where name='cc-test/asset';
  assert not found, 'Worker could change an asset';
end;
$$;
select set_config('request.jwt.claims','{"app_metadata":{"cc_storage_owner":true}}',true);
insert into storage.objects(bucket_id,name) values ('command-center-assets','cc-test/owner');
do $$
begin
  assert (select count(*) from storage.objects where name like 'cc-test/%')=2, 'Owner list';
  begin
    insert into storage.objects(bucket_id,name) values ('cc-other-fixture','cc-test/cross');
    raise exception 'Owner could upload to another bucket';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
rollback;
