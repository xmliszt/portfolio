import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { isJsonObject } from "@/lib/cc/is-json-object";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { readManagedDelivery } from "@/lib/cc/managed-publish/read-managed-delivery";
import { readManagedPublishOptions } from "@/lib/cc/managed-publish/read-managed-publish-options";
import { readProviderPostId } from "@/lib/cc/managed-publish/read-provider-post-id";
import {
  requestUniPost,
  UNIPOST_STATUS_TIMEOUT_MESSAGE,
} from "@/lib/cc/managed-publish/request-unipost";

import type { PostRow } from "./cc-rows";
import { markPostLive } from "./mark-post-live";
import { notifyPublishOutcome } from "./notify-publish-outcome";

const STATUS_BATCH_SIZE = 20;
const STATUS_POLL_INTERVAL_MS = 50_000;
const STATUS_TIMEOUT_MS = 24 * 60 * 60 * 1_000;
const TIMED_OUT_POLL_INTERVAL_MS = 15 * 60_000;
const RECOVERY_DELAY_MS = 2 * 60_000;
const RECOVERY_WINDOW_MS = 10 * 60_000;

export async function reconcileManagedPublishes(options: { now: Date }) {
  const sql = getCcDatabase();
  const checkBefore = new Date(options.now.getTime() - STATUS_POLL_INTERVAL_MS);
  const timedOutBefore = new Date(options.now.getTime() - STATUS_TIMEOUT_MS);
  const recoveryBefore = new Date(options.now.getTime() - RECOVERY_DELAY_MS);
  const recoverSince = new Date(options.now.getTime() - RECOVERY_WINDOW_MS);
  const timedOutCheckBefore = new Date(
    options.now.getTime() - TIMED_OUT_POLL_INTERVAL_MS
  );
  await sql`
    update command_center.posts
    set publish_provider_request = null
    where publish_provider_request is not null
      and publish_request_started_at < ${recoverSince}
  `;
  const posts = await sql<PostRow[]>`
    update command_center.posts
    set publish_status_checked_at = ${options.now}
    where id in (
      select id
      from command_center.posts
      where status in ('draft', 'scheduled')
        and platform_post_id is null
        and (
          (publish_provider_post_id is not null
            and (publish_error is null or publish_error = ${UNIPOST_STATUS_TIMEOUT_MESSAGE}))
          or (publish_provider_post_id is null and publish_provider_request is not null
            and publish_request_started_at between ${recoverSince} and ${recoveryBefore})
        )
        and (publish_status_checked_at is null
          or publish_status_checked_at < case when publish_error = ${UNIPOST_STATUS_TIMEOUT_MESSAGE}
            then ${timedOutCheckBefore}::timestamptz else ${checkBefore}::timestamptz end)
      order by publish_status_checked_at asc nulls first, publish_claimed_at, id
      limit ${STATUS_BATCH_SIZE}
      for update skip locked
    )
    returning *
  `;
  const outcomes = await Promise.all(
    posts.map(async (post) => {
      const platform = post.platform;
      if (!isManagedPublishPlatform(platform)) return "pending";
      if (post.publish_provider_post_id === null) {
        if (
          !isJsonObject(post.publish_provider_request) ||
          post.publish_claimed_at === null
        )
          return "pending";
        const recovered = await requestUniPost({
          path: "/posts",
          body: post.publish_provider_request,
          idempotencyKey: `${post.id}:${Date.parse(post.publish_claimed_at)}`,
        });
        const submissionId =
          recovered.kind === "ok"
            ? readProviderPostId(recovered.data)
            : undefined;
        if (submissionId !== undefined) {
          await sql`
            update command_center.posts
            set publish_provider_post_id = ${submissionId}, publish_provider_request = null,
                publish_error = null, publish_status_checked_at = null
            where id = ${post.id}
              and status in ('draft', 'scheduled')
              and publish_claimed_at = ${post.publish_claimed_at}::text::timestamptz
              and publish_provider_post_id is null
              and platform_post_id is null
          `;
        }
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
        post.publish_error !== UNIPOST_STATUS_TIMEOUT_MESSAGE &&
        post.publish_request_started_at !== null &&
        new Date(post.publish_request_started_at) < timedOutBefore
          ? {
              kind: "failed" as const,
              message: UNIPOST_STATUS_TIMEOUT_MESSAGE,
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
            and publish_error is not distinct from ${post.publish_error}
            and platform_post_id is null
          returning id
        `;
          if (failed.length === 0) return "pending";
          await notifyPublishOutcome({
            post,
            now: options.now,
            outcome: {
              kind: "failed",
              error: result.message,
              uncertain: result.uncertain,
            },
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
