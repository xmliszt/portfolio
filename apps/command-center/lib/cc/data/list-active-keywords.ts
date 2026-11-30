import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";

/** Return the keywords that are not archived, oldest first. */
export async function listActiveKeywords() {
  const sql = getCcDatabase();
  const data = await sql<CcRow<"keywords">[]>`
    select *
    from command_center.keywords
    where archived_at is null
    order by created_at asc
  `;
  return data;
}
