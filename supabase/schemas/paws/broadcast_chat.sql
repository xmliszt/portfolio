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
