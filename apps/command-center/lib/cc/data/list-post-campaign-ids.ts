import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";

/** Return the `id` and `campaign_id` of each post in `postIds`. */
export async function listPostCampaignIds(options: {
  postIds: readonly string[];
}) {
  if (options.postIds.length === 0) return [];
  const sql = getCcDatabase();
  const data = await sql<Pick<CcRow<"posts">, "id" | "campaign_id">[]>`
    select id, campaign_id
    from command_center.posts
    where id = any(${sql.array([...options.postIds])}::uuid[])
  `;
  return data;
}
