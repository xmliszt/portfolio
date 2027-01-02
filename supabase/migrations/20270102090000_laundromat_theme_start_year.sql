alter table laundro_cafe.theme_schedules
  add column start_year integer check (start_year between 1000 and 9999);
