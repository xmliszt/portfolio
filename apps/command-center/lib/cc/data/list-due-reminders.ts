import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import {
  METRIC_SYNC_GRACE_MS,
  METRIC_SYNC_PLATFORM_IDS,
} from "@/lib/cc/metric-sync-platforms";

const REPLY_WINDOW_MS = 2 * 60 * 60_000;

/** Return reminders whose `fire_at` has passed and that are not done, oldest first, leaving out "reply" reminders that fired more than two hours ago and "log" reminders of `METRIC_SYNC_PLATFORM_IDS` posts still inside `METRIC_SYNC_GRACE_MS`. */
export async function listDueReminders(options: { now: Date }) {
  const replyWindowStart = new Date(
    options.now.getTime() - REPLY_WINDOW_MS
  ).toISOString();
  const syncGraceStart = new Date(
    options.now.getTime() - METRIC_SYNC_GRACE_MS
  ).toISOString();
  const sql = getCcDatabase();
  const data = await sql<CcRow<"reminders">[]>`
    select *
    from command_center.reminders
    where fire_at <= ${options.now.toISOString()}
      and done_at is null
      and (kind <> 'reply' or fire_at >= ${replyWindowStart})
      and not (
        kind = 'log'
        and fire_at > ${syncGraceStart}
        and post_id in (
          select id
          from command_center.posts
          where platform = any(${sql.array([...METRIC_SYNC_PLATFORM_IDS])}::text[])
        )
      )
    order by fire_at asc
  `;
  return data;
}
