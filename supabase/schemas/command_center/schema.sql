create schema "command_center";

alter default privileges for role postgres in schema "command_center" revoke all on tables from service_role;
alter default privileges for role postgres in schema "command_center" revoke all on sequences from service_role;
alter default privileges for role postgres in schema "command_center" revoke all on functions from service_role;
