"use server";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { collectUploadedAssets } from "@/lib/cc/collect-uploaded-assets";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";

/** Return the files already uploaded to any post of `postId`'s campaign, or to any custom post when `postId` has no campaign. */
export async function listReusableAssets(options: { postId: string }) {
  await requireCcOwner();
  const sql = getCcDatabase();
  const post = requireCcRow(
    await sql<Pick<CcRow<"posts">, "campaign_id">[]>`
    select campaign_id
    from command_center.posts
    where id = ${options.postId}
  `
  );
  const posts = await sql<Pick<CcRow<"posts">, "assets">[]>`
    select assets from command_center.posts
    where campaign_id is not distinct from ${post.campaign_id}::uuid
    order by created_at desc
  `;
  return collectUploadedAssets(posts.map((row) => row.assets));
}
