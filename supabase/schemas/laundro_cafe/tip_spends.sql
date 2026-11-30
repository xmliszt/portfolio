create table "laundro_cafe"."tip_spends" (
  "attempt" uuid primary key,
  "tip_number" integer not null references "laundro_cafe"."tips" ("number"),
  "machine_id" text,
  "spent_at" timestamptz not null default now()
);

create index "tip_spends_tip_number_idx" on "laundro_cafe"."tip_spends" ("tip_number");

alter table "laundro_cafe"."tip_spends" enable row level security;

revoke all on table "laundro_cafe"."tip_spends" from "anon", "authenticated";
grant select, insert on table "laundro_cafe"."tip_spends" to "service_role";
