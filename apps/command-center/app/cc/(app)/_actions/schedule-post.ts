"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { syncPostReminders } from "@/lib/cc/data/sync-post-reminders";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

/** Move an unposted post to `scheduledAt` with status "scheduled" and its unposted replies and comments by the same amount in one database call, mark it `scheduled_by = 'user'`, turn auto-posting off and clear an earlier auto-post failure, resync their reminders, and return the moved post. */
export async function schedulePost(options: {
  postId: string;
  scheduledAt: string;
}) {
  await requireCcOwner();
  const sql = getCcDatabase();
  const moved = await sql<CcRow<"posts">[]>`
    select * from command_center.reschedule_post(${options.postId}, ${new Date(options.scheduledAt).toISOString()}, 'user')
  `;
  await sql`
    update command_center.posts
    set auto_publish = false, publish_error = null, publish_claimed_at = null
    where id = ${options.postId}
      and publish_error is not null
      and publish_request_started_at is null
      and platform_post_id is null
  `;
  await Promise.all(
    moved.map((row) =>
      syncPostReminders({
        postId: row.id,
        status: row.status,
        kind: row.kind,
        repostAs: row.repost_as,
        parentPostId: row.parent_post_id,
        campaignId: row.campaign_id,
        scheduledAt: row.scheduled_at,
        postedAt: row.posted_at,
      })
    )
  );
  revalidatePath("/cc", "layout");
  const post = moved.find((row) => row.id === options.postId);
  if (post === undefined)
    throw new Error("The rescheduled post was not returned");
  return post;
}
