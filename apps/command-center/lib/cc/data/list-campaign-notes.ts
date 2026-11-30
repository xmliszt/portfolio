import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

/** Return the campaign's learnings notes, newest first. */
export async function listCampaignNotes(options: { campaignId: string }) {
  const sql = getCcDatabase();
  const data = await sql<CcRow<"notes">[]>`
    select *
    from command_center.notes
    where campaign_id = ${options.campaignId}
    order by created_at desc
  `;
  return data;
}
