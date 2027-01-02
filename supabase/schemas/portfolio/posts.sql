create table "portfolio"."posts" (
  "id" uuid primary key default gen_random_uuid(),
  "slug" text not null unique check ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  "is_legacy" boolean not null default false,
  "draft_revision_id" uuid,
  "published_revision_id" uuid,
  "created_at" timestamptz not null default now()
);

alter table "portfolio"."posts" enable row level security;
