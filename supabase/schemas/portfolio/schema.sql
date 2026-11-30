create schema "portfolio";

alter default privileges for role postgres in schema "portfolio" revoke all on tables from service_role;
alter default privileges for role postgres in schema "portfolio" revoke all on sequences from service_role;
alter default privileges for role postgres in schema "portfolio" revoke all on functions from service_role;
