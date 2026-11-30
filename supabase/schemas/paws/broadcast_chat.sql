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
    where m.inserted_at = transaction_timestamp()::timestamp and m.topic = chat_topic
      and m.private is true and m.extension = 'broadcast' and m.event = 'chat'
      and m.payload ->> 'broadcastId' = broadcast_id::text
  ) then
    raise exception 'Paws chat broadcast was not stored' using errcode = 'P0001';
  end if;
end;
$$;

revoke all on function paws.broadcast_chat(text, jsonb) from public, anon, authenticated, service_role;
grant execute on function paws.broadcast_chat(text, jsonb) to paws_app;
