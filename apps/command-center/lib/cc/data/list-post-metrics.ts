import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

/** Return every metric row for the given posts, oldest first. */
export async function listPostMetrics(options: { postIds: string[] }) {
  if (options.postIds.length === 0) return [];
  const sql = getCcDatabase();
  const data = await sql<CcRow<"post_metrics">[]>`
    select *
    from command_center.post_metrics
    where post_id = any(${sql.textArray(options.postIds)}::uuid[])
    order by captured_at asc
  `;
  return data;
}
