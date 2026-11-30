# App database access

Migration `20261130120000` creates four server logins without passwords. Each role has schema usage, table privileges for the operations in `schemas/runtime_permissions.sql`, and policies for its own server-side queries. The server authorizes individual requests. Each login can access the rows its app serves. The logins have no role memberships, table ownership, schema creation rights, or RLS bypass. Identity columns generate values during inserts without direct sequence grants.

| Login | SQL operations | Shared service |
| --- | --- | --- |
| `portfolio_app` | Read the five Portfolio tables. Insert and update post views and ratings. | `portfolio.list_photo_names()` lists up to 100 root objects from the public `photos` bucket in name order. Public `bgm` and photo URLs need no database login. |
| `laundro_cafe_app` | Read notebooks, entries, translations, reports, books, notes, votes, themes, visits, and tips. Write through the listed invoker routines and table grants. | Browser clients use the existing private `laundromat:room` broadcast and presence policies. |
| `paws_app` | Read and write cats, membership, join history, and chat status. Call `paws.delete_account_content(user_id uuid)` using the verified request user's ID. | `paws.broadcast_chat(room_id text, message jsonb)` calls Realtime for the private `paws:chat:<room_id>` topic and `chat` event. Send the verified user's UUID in `message.userId`. |
| `command_center_app` | Manage campaigns, posts, metrics, reminders, notes, keywords, counts, integrations, and Telegram update IDs. Call `reschedule_post`. Read and update the single worker session. | The private `command-center-assets` bucket uses verified Auth JWTs for Storage API requests. |

## Credentials and shared services

Assign a separate password to each role outside Git through an authorized database administrator. Use the transaction pooler host and port from the project's Connect panel, a username of `<app_role>.<project_ref>`, database `postgres`, and TLS. Qualify schema names and disable named prepared statements in each client. Credentials belong only to the corresponding server. Validate `select current_user` through each pooler connection before switching traffic. [Supabase connection pooling](https://supabase.com/docs/guides/database/connecting-to-postgres)

For hosted Supabase, set `APP_DATABASE_CA` to the PEM certificate from the project's Database Settings. The app uses this certificate to verify the pooler's identity. [Supabase TLS configuration](https://supabase.com/docs/guides/platform/ssl-enforcement)

Set `app_metadata.cc_storage_owner` to the JSON boolean `true` on the authorized owner through an Auth administrator. That identity can list, sign, download, and upload new objects in the CC bucket. Give the background Auth identity only `app_metadata.cc_storage_worker = true` for list, sign, and download. The current upload flow creates new objects without upserting. Provision the background identity's initial refresh token through a parameterized admin insert into `command_center.storage_worker_session(refresh_token)`. Keep tokens out of SQL history and logs. Refresh JWTs after changing claims. Coordinate refresh-token rotation in the CC server, locking the singleton row when concurrent jobs can refresh it. The SQL logins have no direct Storage, Auth, or Realtime grants. [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)

Only the four Paws `user_id` columns reference `auth.users` among the app schemas. Account deletion removes that user's cats, room memberships, join records, chat status rows, and retained private Paws chat broadcasts attributed to the same UUID. Deletion locks the user and stores SHA-256 fingerprints of their current Auth session UUIDs in a private Paws table. A fresh sign-in has a new UUID. Each Paws writer must call `paws.lock_account(user_id)` and then `paws.is_session_revoked(user_id, session_id)` in separate statements in the same READ COMMITTED transaction as its writes. Use both IDs from the verified JWT. The check denies a missing session, a session owned by another user, a session past its Auth `not_after` deadline, or a fingerprint recorded by Paws. The former meow attribution, reports, attempts, storage paths, and daily credits were dropped in `20261031120000`. No current Paws table has an object path or bucket ID. Laundro visitor IDs and CC ownership refer to separate app state. Auth users and sessions remain shared.

The Paws chat cleanup and broadcast functions and the Portfolio photo function have fixed shared-service operations, empty search paths, and execute grants to their individual apps. The existing Paws `room_role(text)` definer checks the JWT session and the user's fresh membership for the requested room when Realtime authorizes a channel. Realtime uses it for private room and chat authorization. Laundro RPCs run as the caller. Its counter and line-reclamation trigger functions retain definer execution and have no public execute grant. The migrations grant the legacy service role access to existing app objects. The Paws and Portfolio runtime functions explicitly revoke the legacy service role's default execute grant.

## Cutover

1. Check inherited privileges before provisioning credentials. Some local Supabase images give `PUBLIC` usage on `net` and access to pg_net's request and response tables, including CC cron traffic. The migration aborts if a new runtime role can use `net`. On a disposable local stack with those grants, run `restrict_pg_net.sql` as the pg_net schema owner after migration `20261117120000`, then apply the app migration. The owner action preserves explicit grants for existing callers. A linked project requires its own read-only ACL check and separate approval for changes.
2. Deploy the four SQL clients and verify browser Realtime and Storage flows. The additive migration preserves existing Data API grants. CC cron jobs keep their existing privileged scheduler context and Vault lookup.
3. After confirming every caller has switched, apply `operations/data_api_cutover.sql` with stop-on-error. It revokes app schema, table, column, routine, and sequence access for `anon`, `authenticated`, and `service_role`. It also revokes the postgres-owned per-schema default grants to `service_role` and restores authenticated execution of the Paws membership helper. It checks the resulting privileges in the same transaction. Remove the four app schemas from the Data API exposed-schema setting. Keep the Realtime and Storage policies and their managed schemas. Incorporate the cutover grants and exposed-schema list into declarative state when adopting the cutover.

## Local verification

Use a disposable Supabase project with a unique project ID, unused ports, and copies of this repository's migrations, seed, and configuration. For local images that require pg_net hardening, start the disposable project with migrations through `20261117120000`, apply the owner action, then copy the runtime migration and run `supabase migration up --local` in that project. The SQL fixtures require a local database administrator that can set all four roles.

Run the following from the repository root with `fixture_container` set to the disposable database container. The SQL tests roll back their fixtures. The PostgreSQL isolation test commits each ordering and removes its fixture rows.

```sh
for test_file in supabase/tests/*.sql; do
  docker exec -i "$fixture_container" psql -X -d postgres -U supabase_admin < "$test_file" || exit 1
done
docker exec -i "$fixture_container" sh -c 'exec "$(dirname "$(pg_config --pgxs)")/../test/isolation/isolationtester" "dbname=postgres user=supabase_admin"' < supabase/tests/paws_delete_account.spec
```

Run the suite before and after cutover. Use `psql -f supabase/tests/data_api_cutover.psql` as the disposable database administrator to apply the real cutover with an unrelated reporting role and verify its default grant survives. It checks 16 role/schema combinations, table and sequence ACLs, effective definer execution, RLS activity, app writes, photo listing, deletion for one of two users, fresh and expired Paws membership, and Storage claims. Pooler authentication and client-to-service delivery require integration checks with provisioned credentials.
