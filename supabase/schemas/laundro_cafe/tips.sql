create table "laundro_cafe"."tips" (
  "number" integer primary key,
  "session_id" text not null unique check ("session_id" like 'cs\_%'),
  "amount_cents" integer not null check ("amount_cents" between 100 and 50000),
  "currency" text not null default 'sgd' check ("currency" = 'sgd'),
  "token_hash" text not null unique check ("token_hash" ~ '^[0-9a-f]{64}$'),
  "email" text check (char_length("email") <= 320),
  "uses" integer not null default 1 check ("uses" between 1 and 15),
  "created_at" timestamptz not null default now()
);

alter table "laundro_cafe"."tips" enable row level security;

revoke all on table "laundro_cafe"."tips" from "anon", "authenticated";

grant all on table laundro_cafe.tips to service_role;
