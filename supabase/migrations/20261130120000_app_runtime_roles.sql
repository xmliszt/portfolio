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

alter function laundro_cafe.append_entry(uuid, text, text, text, integer) security invoker;
alter function laundro_cafe.append_doodle(uuid, jsonb, integer) security invoker;
alter function laundro_cafe.record_visit(uuid, text, text, text, uuid) security invoker;
alter function laundro_cafe.spend_tip(text, uuid, text) security invoker;
alter function laundro_cafe.fulfill_tip(text, integer, text, text, integer) security invoker;
alter function laundro_cafe.latest_visible_book_notes(bigint[]) security invoker;
alter function laundro_cafe.recommend_book(uuid, text, text, text, text, text, integer, text, text, text, text) security invoker;

grant usage on schema portfolio to portfolio_app;
revoke execute on all functions in schema portfolio from public;

grant select on portfolio.bgms,
  portfolio.hobby_item_groups,
  portfolio.hobby_items to portfolio_app;
create policy portfolio_app on portfolio.bgms
  for select to portfolio_app using (true);
create policy portfolio_app on portfolio.hobby_item_groups
  for select to portfolio_app using (true);
create policy portfolio_app on portfolio.hobby_items
  for select to portfolio_app using (true);

grant select, insert, update on portfolio.post_views,
  portfolio.ratings to portfolio_app;
create policy portfolio_app on portfolio.post_views
  to portfolio_app using (true) with check (true);
create policy portfolio_app on portfolio.ratings
  to portfolio_app using (true) with check (true);

grant usage on schema laundro_cafe to laundro_cafe_app;
revoke execute on all functions in schema laundro_cafe from public;

grant select on laundro_cafe.theme_schedules to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.theme_schedules
  for select to laundro_cafe_app using (true);

grant select, insert on laundro_cafe.notebook_entries,
  laundro_cafe.notebook_entry_authors,
  laundro_cafe.books,
  laundro_cafe.book_notes,
  laundro_cafe.book_note_authors,
  laundro_cafe.tip_spends,
  laundro_cafe.entry_reports,
  laundro_cafe.book_note_reports to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.notebook_entries
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.notebook_entry_authors
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.books
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.book_notes
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.book_note_authors
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.tip_spends
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.entry_reports
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.book_note_reports
  to laundro_cafe_app using (true) with check (true);

grant select, insert, update on laundro_cafe.notebooks,
  laundro_cafe.entry_translations,
  laundro_cafe.book_note_translations,
  laundro_cafe.tips to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.notebooks
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.entry_translations
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.book_note_translations
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.tips
  to laundro_cafe_app using (true) with check (true);

grant select, insert, delete on laundro_cafe.book_votes to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.book_votes
  to laundro_cafe_app using (true) with check (true);

grant select, insert, update, delete on laundro_cafe.visits to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.visits
  to laundro_cafe_app using (true) with check (true);

grant usage on schema paws to paws_app;
revoke execute on all functions in schema paws from public;

grant select, insert, update, delete on paws.cats,
  paws.chat_messages,
  paws.room_members to paws_app;
create policy paws_app on paws.cats
  to paws_app using (true) with check (true);
create policy paws_app on paws.chat_messages
  to paws_app using (true) with check (true);
create policy paws_app on paws.room_members
  to paws_app using (true) with check (true);

grant select, insert, delete on paws.room_joins to paws_app;
create policy paws_app on paws.room_joins
  to paws_app using (true) with check (true);

grant usage on schema command_center to command_center_app;
revoke execute on all functions in schema command_center from public;

grant select, insert, update, delete on command_center.campaigns,
  command_center.posts,
  command_center.reminders,
  command_center.integrations to command_center_app;
create policy command_center_app on command_center.campaigns
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.posts
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.reminders
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.integrations
  to command_center_app using (true) with check (true);

grant select, insert, delete on command_center.notes,
  command_center.post_metrics,
  command_center.telegram_updates to command_center_app;
create policy command_center_app on command_center.notes
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.post_metrics
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.telegram_updates
  to command_center_app using (true) with check (true);

grant select, insert, update on command_center.keywords,
  command_center.keyword_counts to command_center_app;
create policy command_center_app on command_center.keywords
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.keyword_counts
  to command_center_app using (true) with check (true);

grant execute on function laundro_cafe.append_entry(uuid, text, text, text, integer) to laundro_cafe_app;
grant execute on function laundro_cafe.append_doodle(uuid, jsonb, integer) to laundro_cafe_app;
grant execute on function laundro_cafe.record_visit(uuid, text, text, text, uuid) to laundro_cafe_app;
grant execute on function laundro_cafe.spend_tip(text, uuid, text) to laundro_cafe_app;
grant execute on function laundro_cafe.fulfill_tip(text, integer, text, text, integer) to laundro_cafe_app;
grant execute on function laundro_cafe.latest_visible_book_notes(bigint[]) to laundro_cafe_app;
grant execute on function laundro_cafe.recommend_book(uuid, text, text, text, text, text, integer, text, text, text, text) to laundro_cafe_app;
grant execute on function command_center.reschedule_post(uuid, timestamptz, text) to command_center_app;

create function portfolio.list_photo_names()
returns table (id uuid, name text)
language sql stable security definer
set search_path = ''
as $$
  select o.id, o.name
  from storage.objects o
  where o.bucket_id = 'photos' and o.name not like '%/%'
  order by o.name
  limit 100;
$$;

revoke all on function portfolio.list_photo_names() from public, anon, authenticated, service_role;
grant execute on function portfolio.list_photo_names() to portfolio_app;

create function paws.broadcast_chat(room_id text, message jsonb)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if room_id is null or room_id !~ '^[a-z0-9-]{1,64}$' or jsonb_typeof(message) is distinct from 'object' then
    raise exception 'invalid chat message' using errcode = '22023';
  end if;
  perform realtime.send(message, 'chat', 'paws:chat:' || room_id, true);
end;
$$;

revoke all on function paws.broadcast_chat(text, jsonb) from public, anon, authenticated, service_role;
grant execute on function paws.broadcast_chat(text, jsonb) to paws_app;

create function paws.delete_chat_broadcasts(user_id uuid)
returns void
language sql security definer
set search_path = ''
as $$
  delete from realtime.messages m
  where m.private and m.extension = 'broadcast' and m.event = 'chat'
    and m.topic like 'paws:chat:%' and m.payload ->> 'userId' = $1::text;
$$;

revoke all on function paws.delete_chat_broadcasts(uuid) from public, anon, authenticated, service_role;
grant execute on function paws.delete_chat_broadcasts(uuid) to paws_app;

create function paws.delete_account_content(user_id uuid)
returns void
language sql security invoker
set search_path = ''
as $$
  select paws.delete_chat_broadcasts($1);
  delete from paws.chat_messages m where m.user_id = $1;
  delete from paws.room_joins j where j.user_id = $1;
  delete from paws.room_members m where m.user_id = $1;
  delete from paws.cats c where c.user_id = $1;
$$;

revoke all on function paws.delete_account_content(uuid) from public, anon, authenticated, service_role;
grant execute on function paws.delete_account_content(uuid) to paws_app;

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
