\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts = on;
insert into storage.buckets (id,name,public) values ('photos','photos',true) on conflict do nothing;
insert into storage.objects (bucket_id,name)
select 'photos','000fixture-'||lpad(i::text,3,'0') from generate_series(1,101) i;
insert into storage.objects (bucket_id,name) values ('photos','000fixture-000/nested'),('command-center-assets','000fixture-000');

set local role portfolio_app;
do $$
begin
  assert (select array_agg(name) from portfolio.list_photo_names()) =
    array(select '000fixture-'||lpad(i::text,3,'0') from generate_series(1,100) i),
    'List the first 100 root photos in name order';
end;
$$;
reset role;
rollback;
