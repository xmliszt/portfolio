insert into laundro_cafe.theme_schedules
  (id, theme_id, enabled, start_year, start_month, start_day, end_month, end_day, time_zone, priority)
values
  ('chinese-new-year-2027', 'chinese-new-year', true, 2027, 2, 5, 2, 21, 'UTC', 10)
on conflict (id) do nothing;
