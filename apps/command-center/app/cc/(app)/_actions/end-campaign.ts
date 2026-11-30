"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { markPostSkipped } from "@/lib/cc/data/mark-post-skipped";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";

/** Set `campaignId`'s `ended_at` to now when it is null, then mark each of its "draft" and "scheduled" posts skipped with `markPostSkipped`. */
export async function endCampaign(options: { campaignId: string }) {
  await requireCcOwner();
  const sql = getCcDatabase();
  await sql`
    update command_center.campaigns
    set ended_at = ${new Date().toISOString()}
    where id = ${options.campaignId}
      and ended_at is null
  `;
  const posts = await sql<Pick<CcRow<"posts">, "id">[]>`
    select id
    from command_center.posts
    where campaign_id = ${options.campaignId}
      and status in ('draft', 'scheduled')
  `;
  await Promise.all(posts.map((post) => markPostSkipped({ postId: post.id })));
  revalidatePath("/cc", "layout");
}
