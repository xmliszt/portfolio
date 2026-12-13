"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { publishClaimedPost } from "@/lib/cc/data/publish-claimed-post";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { isAutoPublishPlatform } from "@/lib/cc/is-auto-publish-platform";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { validateManagedPublish } from "@/lib/cc/managed-publish/validate-managed-publish";
import type { PublishResult } from "@/lib/cc/publish-result";
import { getCcOwnerStorage } from "@/lib/cc/supabase/get-cc-owner-storage";

/** Claim an unposted post on a platform in `AUTO_PUBLISH_PLATFORM_IDS` and publish it now through the platform's API, whether or not auto-posting is on; return the outcome, or why it was not started. */
export async function publishPostNow(options: {
  postId: string;
  publishOptions?: unknown;
  displayedUpdatedAt?: string;
}): Promise<PublishResult> {
  await requireCcOwner();
  const now = new Date();
  const sql = getCcDatabase();
  const post = requireCcRow(
    await sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where id = ${options.postId}
  `
  );
  if (!isAutoPublishPlatform(post.platform)) {
    return {
      kind: "error",
      message: "CC cannot publish this platform via API.",
    };
  }
  if (post.status !== "draft" && post.status !== "scheduled") {
    return { kind: "error", message: "This post is already live or skipped." };
  }
  if (post.publish_request_started_at !== null) {
    return {
      kind: "error",
      message: "Check the provider’s submission before posting again.",
    };
  }
  const platform = post.platform;
  const isManaged = isManagedPublishPlatform(platform);
  if (isManaged && options.displayedUpdatedAt !== post.updated_at) {
    return {
      kind: "error",
      message: "The post changed. Reload and review it before publishing.",
    };
  }
  const managed = isManaged
    ? await validateManagedPublish({
        post,
        platform,
        value: options.publishOptions ?? post.publish_options,
      })
    : undefined;
  if (managed?.kind === "error") return managed;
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
        ${managed === undefined ? sql`` : sql`, publish_options = ${sql.json(managed.settings)}::jsonb`}
    where id = ${options.postId}
      and status in ('draft', 'scheduled')
      and kind in ('post', 'repost', 'reply', 'comment')
      and platform_post_id is null
      and publish_request_started_at is null
      ${managed === undefined ? sql`` : sql`and updated_at = ${post.updated_at}::text::timestamptz`}
      and publish_claimed_at is not distinct from ${post.publish_claimed_at}::text::timestamptz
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
