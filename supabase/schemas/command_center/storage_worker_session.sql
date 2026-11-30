create table command_center.storage_worker_session (
  id boolean primary key default true check (id),
  refresh_token text not null,
  access_token text,
  expires_at timestamptz
);

alter table command_center.storage_worker_session enable row level security;
revoke all on command_center.storage_worker_session from public, anon, authenticated, service_role;
grant select, update on command_center.storage_worker_session to command_center_app;

create policy command_center_app_read on command_center.storage_worker_session
  for select to command_center_app using (true);
create policy command_center_app_refresh on command_center.storage_worker_session
  for update to command_center_app using (true) with check (true);
