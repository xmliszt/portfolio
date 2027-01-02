create table "portfolio"."posts" (
  "id" uuid primary key default gen_random_uuid(),
  "slug" text not null unique check ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  "is_legacy" boolean not null default false,
  "draft_revision_id" uuid,
  "published_revision_id" uuid,
  "created_at" timestamptz not null default now()
);

alter table "portfolio"."posts" enable row level security;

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

grant select, insert (slug), update (draft_revision_id, published_revision_id)
  on portfolio.posts to portfolio_app;
create policy portfolio_app on portfolio.posts
  to portfolio_app using (true) with check (true);

grant select, insert (post_id, schema_version, document)
  on portfolio.post_revisions to portfolio_app;
create policy portfolio_app on portfolio.post_revisions
  for select to portfolio_app using (true);
create policy portfolio_app_insert on portfolio.post_revisions
  for insert to portfolio_app with check (true);

insert into portfolio.posts (slug, is_legacy) values
  ('chatgpt-custom-model-and-its-great-potentials-in-personalised-education', true),
  ('what-makes-a-good-edtech-game', true),
  ('learning-with-personalisation-generative-ai-adoption', true),
  ('unlocking-power-memory-strategies-lasting-learning', true),
  ('taboo-ai-revolutionizing-english-learning-with-engaging-gameplay', true),
  ('unlocking-learning-potential-the-power-of-epistemic-feedback-in-education', true),
  ('introduction-empowering-learners', true);
