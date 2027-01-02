# Welcome to my personal website!

Shield: [![CC BY-NC-SA 4.0][cc-by-nc-sa-shield]][cc-by-nc-sa]

This work is licensed under a
[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License][cc-by-nc-sa].

[![CC BY-NC-SA 4.0][cc-by-nc-sa-image]][cc-by-nc-sa]

 [cc-by-nc-sa]: http://creativecommons.org/licenses/by-nc-sa/4.0/
 [cc-by-nc-sa-image]: https://licensebuttons.net/l/by-nc-sa/4.0/88x31.png
 [cc-by-nc-sa-shield]: https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg

## App workspaces

| App | Workspace | Vercel project | Domain | Supabase schema |
| --- | --- | --- | --- | --- |
| Portfolio | `apps/portfolio` | `portfolio` | `liyuxuan.dev` | `portfolio` |
| Laundromat | `apps/laundromat` | `laundro-cafe` | `laundro.cafe` | `laundro_cafe` |
| Paws | `apps/paws` | `paws-garden` | `paws.garden` | `paws` |
| Command Center | `apps/command-center` | `command-center` | `cc.liyuxuan.dev` | `command_center` |

Run `npm ci` at the repository root with Node 24. Run `npm run dev` for Portfolio or, for example, `npm run dev -w @portfolio/paws -- --port 3002` for Paws. Run `npm run build` to build every app or pass `-w @portfolio/portfolio` to build only Portfolio.

Set each Vercel project's Root Directory to its workspace directory and enable source files outside the root for the npm lockfile and shared packages. Enable Web Analytics in each project. Joodle content and APIs live in the Portfolio workspace.

## Supabase schema workflow

The apps share one Supabase project and use one declarative Postgres schema per app.

- `supabase/schemas/portfolio/` — tables for the personal site (`posts`, `post_revisions`, `post_views`, `ratings`, `bgms`, `hobby_*`).
- `supabase/schemas/laundro_cafe/` — tables and functions for laundro.cafe.
- `supabase/schemas/paws/` — cats, room membership, and chat delivery tracking.
- `supabase/schemas/command_center/` — planning, publishing, reminders, and integrations.

Each deployed app uses a server-only `APP_DATABASE_URL` and its own Postgres role. Command Center uses Supabase's session pooler. The other apps use its transaction pooler. Use a separate password for each role and separate databases for Preview and Production. See [App database access](supabase/operations/runtime_roles.md) for role setup, local verification, and the Data API cutover.

When schema changes are made:

1. Edit the SQL files under `supabase/schemas/<schema>/`, and list any new file in `schema_paths` in `supabase/config.toml` in dependency order.
2. Generate a migration from the declared state: `supabase db diff -f <migration_name>`.
3. Read the generated migration. The diff does not track column grants, schema grants, publications, data changes, or moving a table between schemas; write those by hand.
4. Apply migrations to the linked project: `npm run db:push`.
5. Regenerate TypeScript types: `npm run db:gen-types`.

Portfolio uses Velite to generate content at build time. Run `npm run codegen:craft` from the repository root after editing craft station source.

## Storage buckets (local dev)

To mirror production storage buckets locally, configure them in `supabase/config.toml` under `[storage.buckets.<name>]` (this repo already defines a `photos` bucket). Then link the CLI and create them in the linked project:

1. Link supabase CLI to your project: `supabase link --project-ref tvstbbuidvwgelgidaqy`
2. (Optional) Place files under folders in `supabase/storage/`

Note: The local `supabase start` process may also create buckets declared in `config.toml` depending on CLI version. If you need seeded files in storage for CI/dev, run an upload step after linking the project.
