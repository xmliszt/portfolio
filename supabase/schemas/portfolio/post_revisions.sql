create table "portfolio"."post_revisions" (
  "id" uuid primary key default gen_random_uuid(),
  "post_id" uuid not null references "portfolio"."posts" ("id"),
  "schema_version" integer not null check ("schema_version" > 0),
  "document" jsonb not null check (jsonb_typeof("document") = 'object'),
  "created_at" timestamptz not null default now(),
  unique ("post_id", "id")
);

alter table "portfolio"."post_revisions" enable row level security;

alter table "portfolio"."posts"
  add foreign key ("id", "draft_revision_id") references "portfolio"."post_revisions" ("post_id", "id"),
  add foreign key ("id", "published_revision_id") references "portfolio"."post_revisions" ("post_id", "id");
