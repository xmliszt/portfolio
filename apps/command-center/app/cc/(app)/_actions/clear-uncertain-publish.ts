"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { readManagedDelivery } from "@/lib/cc/managed-publish/read-managed-delivery";
import { readManagedPublishOptions } from "@/lib/cc/managed-publish/read-managed-publish-options";
import { requestUniPost } from "@/lib/cc/managed-publish/request-unipost";

export async function clearUncertainPublish(options: {
  postId: string;
  startedAt: string;
}) {
  await requireCcOwner();
  const sql = getCcDatabase();
  const [post] = await sql<PostRow[]>`
    select *
    from command_center.posts
    where id = ${options.postId} and platform <> 'xiaohongshu'
      and publish_request_started_at = ${options.startedAt}::text::timestamptz
      and publish_error is not null and platform_post_id is null
  `;
  if (
    post?.publish_provider_request &&
    post.publish_provider_post_id === null
  ) {
    return {
      kind: "error",
      message:
        "CC is still checking this submission. Check again in a few minutes.",
    } as const;
  }
  if (
    post?.publish_provider_post_id &&
    isManagedPublishPlatform(post.platform)
  ) {
    const settings = readManagedPublishOptions({
      platform: post.platform,
      value: post.publish_options,
    });
    const status = await requestUniPost({
      path: `/posts/${encodeURIComponent(post.publish_provider_post_id)}`,
    });
    const delivery =
      settings && status.kind === "ok"
        ? readManagedDelivery({
            platform: post.platform,
            accountId: settings.accountId,
            data: status.data,
          })
        : undefined;
    if (delivery?.kind === "published" || delivery?.kind === "pending") {
      await sql`
        update command_center.posts
        set publish_error = null, publish_status_checked_at = null
        where id = ${post.id}
          and publish_request_started_at = ${options.startedAt}::text::timestamptz
          and status in ('draft', 'scheduled') and platform_post_id is null
      `;
      revalidatePath("/cc", "layout");
      return {
        kind: "error",
        message:
          "UniPost still has this submission. CC will check its status again.",
      } as const;
    }
    if (delivery?.kind !== "failed" || delivery.uncertain) {
      return {
        kind: "error",
        message:
          "CC could not confirm that UniPost stopped this submission. Check its status in UniPost.",
      } as const;
    }
  }
  const cleared = await sql`
    with cleared as (
      update command_center.posts
      set auto_publish = false, publish_error = null, publish_options = null,
          publish_claimed_at = null, publish_provider_post_id = null,
          publish_request_started_at = null, publish_status_checked_at = null,
          publish_provider_request = null,
          updated_at = now()
      where id = ${options.postId} and platform <> 'xiaohongshu' and status in ('draft', 'scheduled')
        and publish_request_started_at = ${options.startedAt}::text::timestamptz
        and publish_error is not null and platform_post_id is null
      returning id
    ), reopened as (
      update command_center.reminders
      set sent_at = null, done_at = null
      where post_id in (select id from cleared)
        and kind = 'post' and telegram_message_id is null
    )
    select id from cleared
  `;
  if (cleared.length === 0) {
    return {
      kind: "error",
      message: "The submission changed. Reload and check it again.",
    } as const;
  }
  revalidatePath("/cc", "layout");
  return { kind: "ok" } as const;
}
