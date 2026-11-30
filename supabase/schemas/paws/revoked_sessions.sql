create table paws.revoked_sessions (
  fingerprint bytea primary key check (octet_length(fingerprint) = 32)
);

alter table paws.revoked_sessions enable row level security;
revoke all on paws.revoked_sessions from public, anon, authenticated, service_role, paws_app;
