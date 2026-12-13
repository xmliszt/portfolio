import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { readManagedDelivery } from "@/lib/cc/managed-publish/read-managed-delivery";
import { readManagedPublishOptions } from "@/lib/cc/managed-publish/read-managed-publish-options";
import { requestUniPost } from "@/lib/cc/managed-publish/request-unipost";

import type { PostRow } from "./cc-rows";
import { markPostLive } from "./mark-post-live";
import { notifyPublishOutcome } from "./notify-publish-outcome";

const STATUS_BATCH_SIZE = 20;
const STATUS_POLL_INTERVAL_MS = 50_000;
const STATUS_TIMEOUT_MS = 24 * 60 * 60 * 1_000;

export async function reconcileManagedPublishes(options: { now: Date }) {
  const sql = getCcDatabase();
  const checkBefore = new Date(options.now.getTime() - STATUS_POLL_INTERVAL_MS);
  const timedOutBefore = new Date(options.now.getTime() - STATUS_TIMEOUT_MS);
  const posts = await sql<PostRow[]>`
    update command_center.posts
    set publish_status_checked_at = ${options.now}
    where id in (
      select id
      from command_center.posts
      where status in ('draft', 'scheduled')
        and publish_provider_post_id is not null
        and publish_error is null
        and platform_post_id is null
        and (publish_status_checked_at is null or publish_status_checked_at < ${checkBefore})
      order by publish_status_checked_at asc nulls first, publish_claimed_at, id
      limit ${STATUS_BATCH_SIZE}
      for update skip locked
    )
    returning *
  `;
  const outcomes = await Promise.all(
    posts.map(async (post) => {
      const platform = post.platform;
      if (
        !isManagedPublishPlatform(platform) ||
        post.publish_provider_post_id === null
      ) {
        return "pending";
      }
      const settings = readManagedPublishOptions({
        platform,
        value: post.publish_options,
      });
      if (settings === undefined) return "pending";
      const response = await requestUniPost({
        path: `/posts/${encodeURIComponent(post.publish_provider_post_id)}`,
      });
      const delivery = readManagedDelivery({
        platform,
        accountId: settings.accountId,
        data: response.kind === "ok" ? response.data : undefined,
      });
      const result =
        delivery.kind === "pending" &&
        post.publish_request_started_at !== null &&
        new Date(post.publish_request_started_at) < timedOutBefore
          ? {
              kind: "failed" as const,
              message:
                "UniPost has not confirmed this post after 24 hours. Check its status before publishing again.",
              uncertain: true,
            }
          : delivery;
      switch (result.kind) {
        case "pending":
          return "pending";
        case "failed": {
          const failed = await sql`
          update command_center.posts
          set publish_error = ${result.message},
              publish_request_started_at = case when ${result.uncertain} then publish_request_started_at else null end,
              publish_provider_post_id = case when ${result.uncertain} then publish_provider_post_id else null end
          where id = ${post.id} and publish_provider_post_id = ${post.publish_provider_post_id}
            and status in ('draft', 'scheduled')
            and publish_error is null and platform_post_id is null
          returning id
        `;
          if (failed.length === 0) return "pending";
          await notifyPublishOutcome({
            post,
            now: options.now,
            outcome: { kind: "failed", error: result.message },
          });
          return "failed";
        }
        case "published": {
          const published = await markPostLive({
            postId: post.id,
            expectedProviderPostId: post.publish_provider_post_id,
            platformPostId: result.platformPostId,
            url: result.url,
          });
          if (published === undefined) return "pending";
          await notifyPublishOutcome({
            post,
            now: options.now,
            outcome: { kind: "posted", url: result.url },
          });
          return "published";
        }
      }
    })
  );
  return {
    published: outcomes.filter((outcome) => outcome === "published").length,
    failed: outcomes.filter((outcome) => outcome === "failed").length,
  };
}
