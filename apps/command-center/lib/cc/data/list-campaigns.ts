import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";

/** Return every campaign, newest `starts_at` first. */
export async function listCampaigns() {
  const sql = getCcDatabase();
  const data = await sql<CcRow<"campaigns">[]>`
    select *
    from command_center.campaigns
    order by starts_at desc nulls last
  `;
  return data;
}
