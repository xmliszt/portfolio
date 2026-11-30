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
