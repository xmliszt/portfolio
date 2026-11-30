create function "laundro_cafe"."fulfill_tip"(
  "p_session_id" text,
  "p_amount_cents" integer,
  "p_token_hash" text,
  "p_email" text default null,
  "p_uses" integer default 1
)
returns "laundro_cafe"."tips"
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_tip laundro_cafe.tips;
begin
  update laundro_cafe.tips
  set email = p_email
  where session_id = p_session_id and email is null and p_email is not null
  returning * into v_tip;
  if found then
    return v_tip;
  end if;

  select * into v_tip from laundro_cafe.tips where session_id = p_session_id;
  if found then
    return v_tip;
  end if;

  perform pg_advisory_xact_lock(hashtext('laundro_cafe.tips'));

  select * into v_tip from laundro_cafe.tips where session_id = p_session_id;
  if found then
    return v_tip;
  end if;

  insert into laundro_cafe.tips ("number", session_id, amount_cents, token_hash, email, uses)
  select coalesce(max("number"), 0) + 1, p_session_id, p_amount_cents, p_token_hash, p_email, p_uses
  from laundro_cafe.tips
  returning * into v_tip;

  return v_tip;
end;
$$;

revoke execute on function "laundro_cafe"."fulfill_tip"(text, integer, text, text, integer) from public, "anon", "authenticated";
grant execute on function "laundro_cafe"."fulfill_tip"(text, integer, text, text, integer) to "service_role";
