"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { publishClaimedPost } from "@/lib/cc/data/publish-claimed-post";
import { getCcOwnerStorage } from "@/lib/cc/supabase/get-cc-owner-storage";
import type { PublishResult } from "@/lib/cc/publish-result";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

/** Claim an unposted post on a platform in `AUTO_PUBLISH_PLATFORM_IDS` and publish it now through the platform's API, whether or not auto-posting is on; return the outcome, or why it was not started. */
export async function publishPostNow(options: {
  postId: string;
}): Promise<PublishResult> {
  await requireCcOwner();
  const now = new Date();
  const sql = getCcDatabase();
  const post = requireCcRow(
    await sql<
      Pick<
        CcRow<"posts">,
        "kind" | "parent_post_id" | "publish_claimed_at" | "publish_error"
      >[]
    >`
    select kind, parent_post_id, publish_claimed_at, publish_error
    from command_center.posts
    where id = ${options.postId}
  `
  );
  if (
    (post.kind === "reply" || post.kind === "comment") &&
    post.parent_post_id !== null
  ) {
    const parent = getOptionalCcRow(
      await sql<Pick<CcRow<"posts">, "status">[]>`
      select status
      from command_center.posts
      where id = ${post.parent_post_id}
    `
    );
    if (parent?.status !== "posted") {
      return {
        kind: "error",
        message:
          "Its parent post is not live yet, so there is nothing to reply to.",
      };
    }
  }
  if (post.publish_claimed_at !== null && post.publish_error === null) {
    return { kind: "error", message: "CC is posting this right now." };
  }
  const claimed = getOptionalCcRow(
    await sql<CcRow<"posts">[]>`
    update command_center.posts
    set publish_claimed_at = ${now}, publish_error = null
    where id = ${options.postId}
      and status in ('draft', 'scheduled')
      and kind in ('post', 'repost', 'reply', 'comment')
      and platform_post_id is null
      and publish_claimed_at is not distinct from ${post.publish_claimed_at}::timestamptz
      and (publish_claimed_at is null or publish_error is not null)
    returning *
  `
  );
  if (claimed === null) {
    return {
      kind: "error",
      message: "This post is already live, skipped, or being posted.",
    };
  }
  const result = await publishClaimedPost({
    post: claimed,
    now,
    getAssetStorage: getCcOwnerStorage,
  });
  revalidatePath("/cc", "layout");
  return result;
}
