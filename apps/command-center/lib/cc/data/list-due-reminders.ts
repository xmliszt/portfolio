import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";

const REPLY_WINDOW_MS = 2 * 60 * 60_000;

/** Return reminders whose `fire_at` has passed and that are not done, oldest first, leaving out "reply" reminders that fired more than two hours ago. */
export async function listDueReminders(options: { now: Date }) {
  const replyWindowStart = new Date(
    options.now.getTime() - REPLY_WINDOW_MS
  ).toISOString();
  const sql = getCcDatabase();
  const data = await sql<CcRow<"reminders">[]>`
    select *
    from command_center.reminders
    where fire_at <= ${options.now.toISOString()}
      and done_at is null
      and (kind <> 'reply' or fire_at >= ${replyWindowStart})
    order by fire_at asc
  `;
  return data;
}
