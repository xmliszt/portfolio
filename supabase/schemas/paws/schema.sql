create schema "paws";

grant usage on schema "paws" to "authenticated";

alter default privileges for role postgres in schema "paws" revoke all on tables from service_role;
alter default privileges for role postgres in schema "paws" revoke all on sequences from service_role;
alter default privileges for role postgres in schema "paws" revoke all on functions from service_role;
