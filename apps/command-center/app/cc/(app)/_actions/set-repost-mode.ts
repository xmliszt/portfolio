"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { syncPostReminders } from "@/lib/cc/data/sync-post-reminders";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import type { RepostPublishMode } from "@/lib/cc/repost-publish-modes";

type SetRepostModeResult = { kind: "ok" } | { kind: "error"; message: string };

/** Set how an unposted, unclaimed repost goes out (`repost_as`), turn auto-post off so the new mode is checked again before it posts, reopen its unsent "post" reminder, and resync its reminders. */
export async function setRepostMode(options: {
  postId: string;
  mode: RepostPublishMode;
}): Promise<SetRepostModeResult> {
  await requireCcOwner();
  const sql = getCcDatabase();
  const post = getOptionalCcRow(
    await sql<CcRow<"posts">[]>`
    update command_center.posts
    set repost_as = ${options.mode}, auto_publish = false, updated_at = ${new Date().toISOString()}
    where id = ${options.postId}
      and kind = 'repost'
      and status in ('draft', 'scheduled')
      and publish_claimed_at is null
    returning *
  `
  );
  if (post === null) {
    return {
      kind: "error",
      message: "The post changed while saving. Reload and try again.",
    };
  }
  await sql`
    update command_center.reminders
    set sent_at = null, done_at = null
    where post_id = ${post.id}
      and kind = 'post'
      and telegram_message_id is null
  `;
  await syncPostReminders({
    postId: post.id,
    status: post.status,
    kind: post.kind,
    repostAs: post.repost_as,
    parentPostId: post.parent_post_id,
    campaignId: post.campaign_id,
    scheduledAt: post.scheduled_at,
    postedAt: post.posted_at,
  });
  revalidatePath("/cc", "layout");
  return { kind: "ok" };
}
