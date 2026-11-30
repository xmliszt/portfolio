create policy "Command Center asset readers" on storage.objects
  for select to authenticated
  using (bucket_id = 'command-center-assets' and (
    (select auth.jwt()) -> 'app_metadata' @> '{"cc_storage_owner":true}'::jsonb
    or (select auth.jwt()) -> 'app_metadata' @> '{"cc_storage_worker":true}'::jsonb
  ));

create policy "Command Center asset uploads" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'command-center-assets'
    and (select auth.jwt()) -> 'app_metadata' @> '{"cc_storage_owner":true}'::jsonb);
