import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

/** Return the X counts of the given keywords from `sinceDay` (`yyyy-MM-dd`) on. */
export async function listKeywordCounts(options: {
  keywordIds: string[];
  sinceDay: string;
}) {
  if (options.keywordIds.length === 0) return [];
  const sql = getCcDatabase();
  const data = await sql<CcRow<"keyword_counts">[]>`
    select *
    from command_center.keyword_counts
    where keyword_id = any(${sql.textArray(options.keywordIds)}::uuid[])
      and source = 'x'
      and day >= ${options.sinceDay}
  `;
  return data;
}
