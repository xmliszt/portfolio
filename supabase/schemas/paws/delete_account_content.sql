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
