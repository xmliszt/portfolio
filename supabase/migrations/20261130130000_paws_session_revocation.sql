create table paws.revoked_sessions (
  fingerprint bytea primary key check (octet_length(fingerprint) = 32)
);

alter table paws.revoked_sessions enable row level security;
revoke all on paws.revoked_sessions from public, anon, authenticated, service_role, paws_app;

create function paws.lock_account(user_id uuid)
returns void
language sql volatile strict security invoker
set search_path = ''
as $$
  select pg_advisory_xact_lock(hashtextextended('paws.account:' || $1::text, 0));
$$;

revoke all on function paws.lock_account(uuid) from public, anon, authenticated, service_role;
grant execute on function paws.lock_account(uuid) to paws_app;

create function paws.is_session_revoked(user_id uuid, session_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select not exists (
    select from auth.sessions s
    where s.user_id = $1 and s.id = $2
      and (s.not_after is null or s.not_after > statement_timestamp())
      and not exists (
        select from paws.revoked_sessions where fingerprint = sha256(uuid_send(s.id))
      )
  );
$$;

revoke all on function paws.is_session_revoked(uuid, uuid) from public, anon, authenticated, service_role;
grant execute on function paws.is_session_revoked(uuid, uuid) to paws_app;

create or replace function paws.delete_account_content(user_id uuid)
returns void
language sql volatile strict security definer
set search_path = ''
as $$
  select paws.lock_account($1);
  insert into paws.revoked_sessions(fingerprint)
    select sha256(uuid_send(s.id)) from auth.sessions s where s.user_id = $1
    on conflict (fingerprint) do nothing;
  select paws.delete_chat_broadcasts($1);
  delete from paws.chat_messages m where m.user_id = $1;
  delete from paws.room_joins j where j.user_id = $1;
  delete from paws.room_members m where m.user_id = $1;
  delete from paws.cats c where c.user_id = $1;
$$;

revoke all on function paws.delete_account_content(uuid) from public, anon, authenticated, service_role;
grant execute on function paws.delete_account_content(uuid) to paws_app;

create or replace function "paws"."room_role"("p_topic" text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select m.role
  from paws.room_members m
  where p_topic like 'paws:room:%'
    and m.room_id = substr(p_topic, char_length('paws:room:') + 1)
    and m.user_id = (select auth.uid())
    and not (select paws.is_session_revoked(auth.uid(), (auth.jwt() ->> 'session_id')::uuid))
    and m.last_seen_at > now() - interval '90 seconds';
$$;

create or replace function paws.broadcast_chat(room_id text, message jsonb)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  chat_topic text := 'paws:chat:' || room_id;
  broadcast_id uuid := gen_random_uuid();
begin
  if room_id is null or room_id !~ '^[a-z0-9-]{1,64}$' or jsonb_typeof(message) is distinct from 'object' then
    raise exception 'invalid chat message' using errcode = '22023';
  end if;
  perform realtime.send(message || jsonb_build_object('broadcastId', broadcast_id), 'chat', chat_topic, true);
  if not exists (
    select from realtime.messages m
    where m.topic = chat_topic
      and m.private is true and m.extension = 'broadcast' and m.event = 'chat'
      and m.payload ->> 'broadcastId' = broadcast_id::text
  ) then
    raise exception 'Paws chat broadcast was not stored' using errcode = 'P0001';
  end if;
end;
$$;

revoke all on function paws.broadcast_chat(text, jsonb) from public, anon, authenticated, service_role;
grant execute on function paws.broadcast_chat(text, jsonb) to paws_app;
