import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

/** Return the earliest open "log" reminder among `postIds` whose `fire_at` is after `now`, or `undefined` when there is none. */
export async function getNextLogReminder(options: {
  now: Date;
  postIds: string[];
}) {
  if (options.postIds.length === 0) return undefined;
  const sql = getCcDatabase();
  const data = getOptionalCcRow(
    await sql<CcRow<"reminders">[]>`
    select *
    from command_center.reminders
    where kind = 'log'
      and post_id = any(${sql.textArray(options.postIds)}::uuid[])
      and fire_at > ${options.now.toISOString()}
      and done_at is null
    order by fire_at asc
    limit 1
  `
  );
  return data ?? undefined;
}
