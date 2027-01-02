grant usage on schema portfolio to portfolio_app;
revoke execute on all functions in schema portfolio from public;

grant select on portfolio.bgms,
  portfolio.hobby_item_groups,
  portfolio.hobby_items to portfolio_app;
create policy portfolio_app on portfolio.bgms
  for select to portfolio_app using (true);
create policy portfolio_app on portfolio.hobby_item_groups
  for select to portfolio_app using (true);
create policy portfolio_app on portfolio.hobby_items
  for select to portfolio_app using (true);

grant select, insert, update on portfolio.post_views,
  portfolio.ratings to portfolio_app;
create policy portfolio_app on portfolio.post_views
  to portfolio_app using (true) with check (true);
create policy portfolio_app on portfolio.ratings
  to portfolio_app using (true) with check (true);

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

grant usage on schema laundro_cafe to laundro_cafe_app;
revoke execute on all functions in schema laundro_cafe from public;

grant select on laundro_cafe.theme_schedules to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.theme_schedules
  for select to laundro_cafe_app using (true);

grant select, insert on laundro_cafe.notebook_entries,
  laundro_cafe.notebook_entry_authors,
  laundro_cafe.books,
  laundro_cafe.book_notes,
  laundro_cafe.book_note_authors,
  laundro_cafe.tip_spends,
  laundro_cafe.entry_reports,
  laundro_cafe.book_note_reports to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.notebook_entries
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.notebook_entry_authors
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.books
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.book_notes
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.book_note_authors
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.tip_spends
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.entry_reports
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.book_note_reports
  to laundro_cafe_app using (true) with check (true);

grant select, insert, update on laundro_cafe.notebooks,
  laundro_cafe.entry_translations,
  laundro_cafe.book_note_translations,
  laundro_cafe.tips to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.notebooks
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.entry_translations
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.book_note_translations
  to laundro_cafe_app using (true) with check (true);
create policy laundro_cafe_app on laundro_cafe.tips
  to laundro_cafe_app using (true) with check (true);

grant select, insert, delete on laundro_cafe.book_votes to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.book_votes
  to laundro_cafe_app using (true) with check (true);

grant select, insert, update, delete on laundro_cafe.visits to laundro_cafe_app;
create policy laundro_cafe_app on laundro_cafe.visits
  to laundro_cafe_app using (true) with check (true);

grant usage on schema paws to paws_app;
revoke execute on all functions in schema paws from public;

grant select, insert, update, delete on paws.cats,
  paws.chat_messages,
  paws.room_members to paws_app;
create policy paws_app on paws.cats
  to paws_app using (true) with check (true);
create policy paws_app on paws.chat_messages
  to paws_app using (true) with check (true);
create policy paws_app on paws.room_members
  to paws_app using (true) with check (true);

grant select, insert, delete on paws.room_joins to paws_app;
create policy paws_app on paws.room_joins
  to paws_app using (true) with check (true);

grant usage on schema command_center to command_center_app;
revoke execute on all functions in schema command_center from public;

grant select, insert, update, delete on command_center.campaigns,
  command_center.posts,
  command_center.reminders,
  command_center.integrations to command_center_app;
create policy command_center_app on command_center.campaigns
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.posts
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.reminders
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.integrations
  to command_center_app using (true) with check (true);

grant select, insert, delete on command_center.notes,
  command_center.post_metrics,
  command_center.telegram_updates to command_center_app;
create policy command_center_app on command_center.notes
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.post_metrics
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.telegram_updates
  to command_center_app using (true) with check (true);

grant select, insert, update on command_center.keywords,
  command_center.keyword_counts to command_center_app;
create policy command_center_app on command_center.keywords
  to command_center_app using (true) with check (true);
create policy command_center_app on command_center.keyword_counts
  to command_center_app using (true) with check (true);

grant execute on function laundro_cafe.append_entry(uuid, text, text, text, integer) to laundro_cafe_app;
grant execute on function laundro_cafe.append_doodle(uuid, jsonb, integer) to laundro_cafe_app;
grant execute on function laundro_cafe.record_visit(uuid, text, text, text, uuid) to laundro_cafe_app;
grant execute on function laundro_cafe.spend_tip(text, uuid, text) to laundro_cafe_app;
grant execute on function laundro_cafe.fulfill_tip(text, integer, text, text, integer) to laundro_cafe_app;
grant execute on function laundro_cafe.latest_visible_book_notes(bigint[]) to laundro_cafe_app;
grant execute on function laundro_cafe.recommend_book(uuid, text, text, text, text, text, integer, text, text, text, text) to laundro_cafe_app;
grant execute on function command_center.reschedule_post(uuid, timestamptz, text) to command_center_app;
