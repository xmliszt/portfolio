import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

/** Delete the most recently captured metric row with `source = 'manual'` and, when no other row remains for its post and checkpoint, reopen that log reminder; return the deleted row, or `undefined` when there is none. */
export async function undoLastMetricEntry() {
  const sql = getCcDatabase();
  const last = getOptionalCcRow(
    await sql<CcRow<"post_metrics">[]>`
    select *
    from command_center.post_metrics
    where source = 'manual'
    order by captured_at desc, id desc
    limit 1
  `
  );
  if (last === null) return undefined;

  await sql`
    delete from command_center.post_metrics
    where id = ${last.id}
  `;
  const [{ count = 0 } = {}] = await sql<{ count: number }[]>`
    select count(*) count
    from command_center.post_metrics
    where post_id = ${last.post_id}
      and checkpoint = ${last.checkpoint}
  `;
  if (count !== 0) return last;
  await sql`
    update command_center.reminders
    set done_at = null
    where post_id = ${last.post_id}
      and kind = 'log'
      and checkpoint = ${last.checkpoint}
  `;
  return last;
}
