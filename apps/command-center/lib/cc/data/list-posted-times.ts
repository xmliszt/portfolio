import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

/** Return `posted_at` of every main post (any campaign, custom posts excluded) posted at or after `since`. */
export async function listPostedTimes(options: { since: Date }) {
  const sql = getCcDatabase();
  const data = await sql<Pick<CcRow<"posts">, "posted_at">[]>`
    select posted_at
    from command_center.posts
    where kind = 'post'
      and status = 'posted'
      and campaign_id is not null
      and posted_at >= ${options.since.toISOString()}
  `;
  return data.flatMap((row) =>
    row.posted_at === null ? [] : [new Date(row.posted_at)]
  );
}
