alter table "command_center"."post_metrics"
  add column "source" text not null default 'manual' check ("source" in ('manual', 'sync'));

select cron.unschedule('command-center-threads-sync')
where exists (select 1 from cron.job where jobname = 'command-center-threads-sync');

select cron.schedule(
  'command-center-metrics-sync',
  '20 * * * *',
  $$
  select net.http_post(
    url := 'https://cc.liyuxuan.dev/api/cc/metrics/sync',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cc_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  )
  where exists (select 1 from vault.decrypted_secrets where name = 'cc_cron_secret');
  $$
);
