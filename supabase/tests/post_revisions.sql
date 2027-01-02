\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts = on;

do $$
declare
  reader text;
  relation regclass;
begin
  foreach reader in array array['anon', 'authenticated', 'service_role'] loop
    foreach relation in array array['portfolio.posts'::regclass, 'portfolio.post_revisions'::regclass] loop
      assert not has_any_column_privilege(reader, relation, 'SELECT, INSERT, UPDATE, REFERENCES'), reader;
      assert not has_table_privilege(reader, relation, 'DELETE, TRUNCATE, TRIGGER'), reader;
    end loop;
  end loop;
end;
$$;

set local role portfolio_app;
do $$
declare
  article uuid;
  other uuid;
  first_revision uuid;
  next_revision uuid;
  pointer text;
begin
  assert not has_column_privilege('portfolio.posts', 'slug', 'UPDATE');
  assert not has_column_privilege('portfolio.posts', 'id', 'INSERT, UPDATE');
  assert not has_column_privilege('portfolio.posts', 'created_at', 'INSERT, UPDATE');
  assert not has_column_privilege('portfolio.post_revisions', 'created_at', 'INSERT');
  assert not has_column_privilege('portfolio.post_revisions', 'id', 'INSERT');
  assert not has_column_privilege('portfolio.posts', 'is_legacy', 'INSERT, UPDATE');
  assert not has_table_privilege('portfolio.posts', 'DELETE');
  assert not has_any_column_privilege('portfolio.post_revisions', 'UPDATE');
  assert not has_table_privilege('portfolio.post_revisions', 'DELETE');

  assert (select array_agg(slug order by slug) from portfolio.posts where is_legacy) = array[
    'chatgpt-custom-model-and-its-great-potentials-in-personalised-education',
    'introduction-empowering-learners',
    'learning-with-personalisation-generative-ai-adoption',
    'taboo-ai-revolutionizing-english-learning-with-engaging-gameplay',
    'unlocking-learning-potential-the-power-of-epistemic-feedback-in-education',
    'unlocking-power-memory-strategies-lasting-learning',
    'what-makes-a-good-edtech-game'
  ];
  begin
    insert into portfolio.posts (slug) values ('introduction-empowering-learners');
    raise exception 'reused a Velite slug';
  exception when unique_violation then null;
  end;
  begin
    insert into portfolio.posts (slug) values ('unsafe/path');
    raise exception 'accepted a nested path';
  exception when check_violation then null;
  end;

  insert into portfolio.posts (slug) values ('first-article') returning id into article;
  insert into portfolio.posts (slug) values ('other-article') returning id into other;
  begin
    insert into portfolio.post_revisions (post_id, schema_version, document)
      values (gen_random_uuid(), 1, '{}');
    raise exception 'accepted a revision without a post';
  exception when foreign_key_violation then null;
  end;
  begin
    insert into portfolio.post_revisions (post_id, schema_version, document) values (null, 1, '{}');
    raise exception 'accepted a null post ID';
  exception when not_null_violation then null;
  end;
  begin
    insert into portfolio.post_revisions (post_id, schema_version, document) values (article, 0, '{}');
    raise exception 'accepted an invalid schema version';
  exception when check_violation then null;
  end;
  begin
    insert into portfolio.post_revisions (post_id, schema_version, document) values (article, 1, '[]');
    raise exception 'accepted a non-object document';
  exception when check_violation then null;
  end;

  insert into portfolio.post_revisions (post_id, schema_version, document)
    values (article, 1, '{"title":"旅途"}') returning id into first_revision;
  update portfolio.posts set draft_revision_id = first_revision where id = article;
  assert (select published_revision_id is null and not is_legacy from portfolio.posts where id = article);
  update portfolio.posts set published_revision_id = draft_revision_id where id = article;
  insert into portfolio.post_revisions (post_id, schema_version, document)
    values (article, 1, '{"title":"Private edit"}') returning id into next_revision;
  update portfolio.posts set draft_revision_id = next_revision where id = article;
  assert (select draft_revision_id = next_revision and published_revision_id = first_revision
    from portfolio.posts where id = article);
  assert (select document->>'title' = '旅途' from portfolio.post_revisions where id = first_revision);

  foreach pointer in array array['draft_revision_id', 'published_revision_id'] loop
    assert not has_column_privilege('portfolio.posts', pointer, 'INSERT');
    begin
      execute format('update portfolio.posts set %I = $1 where id = $2', pointer) using next_revision, other;
      raise exception 'linked another article through %', pointer;
    exception when foreign_key_violation then null;
    end;
  end loop;
end;
$$;
reset role;

grant usage on schema portfolio to authenticated;
grant select on portfolio.posts, portfolio.post_revisions to authenticated;
set local role authenticated;
do $$
begin
  assert not exists (select from portfolio.posts);
  assert not exists (select from portfolio.post_revisions);
end;
$$;
rollback;
