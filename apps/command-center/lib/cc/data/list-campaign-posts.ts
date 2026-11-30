import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

import type { PostRow } from "./cc-rows";

/** Return the campaign's posts, only those of `variant` when it is set, ordered by `scheduled_at` with unscheduled drafts last. */
export async function listCampaignPosts(options: {
  campaignId: string;
  variant?: "mine" | "chatgpt";
}) {
  const sql = getCcDatabase();
  return sql<PostRow[]>`
    select *
    from command_center.posts
    where campaign_id = ${options.campaignId}
    ${options.variant === undefined ? sql`` : sql`and variant = ${options.variant}`}
    order by scheduled_at asc nulls last, created_at asc, id asc
  `;
}
