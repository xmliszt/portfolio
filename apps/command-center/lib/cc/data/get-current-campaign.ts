import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

/** Return the campaign with the latest `starts_at` among those whose `ended_at` is null, else the one with the latest `ended_at`, or `undefined` when there is none. */
export async function getCurrentCampaign() {
  const sql = getCcDatabase();
  const data = getOptionalCcRow(
    await sql<CcRow<"campaigns">[]>`
    select *
    from command_center.campaigns
    order by ended_at desc nulls first, starts_at desc nulls last
    limit 1
  `
  );
  return data ?? undefined;
}
