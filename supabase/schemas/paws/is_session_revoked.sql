create function paws.is_session_revoked(session_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select $1 is null or exists (
    select from paws.revoked_sessions where fingerprint = sha256(uuid_send($1))
  );
$$;

revoke all on function paws.is_session_revoked(uuid) from public, anon, authenticated, service_role;
grant execute on function paws.is_session_revoked(uuid) to paws_app;
