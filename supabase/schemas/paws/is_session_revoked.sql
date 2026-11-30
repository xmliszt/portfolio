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
