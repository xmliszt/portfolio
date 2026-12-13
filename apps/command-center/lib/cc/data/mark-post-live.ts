import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { UNIPOST_STATUS_TIMEOUT_MESSAGE } from "@/lib/cc/managed-publish/request-unipost";

import { syncPostReminders } from "./sync-post-reminders";

/** Mark a post as posted now with its live `url` and `platformPostId` (a post already posted keeps its `posted_at` and `url`), close its "post" reminder, plan its reply and log reminders from its `posted_at`, and return the post. */
export async function markPostLive(options: {
  postId: string;
  url: string | undefined;
  platformPostId: string | undefined;
  manual?: true;
  expectedProviderPostId?: string;
}) {
  const sql = getCcDatabase();
  const now = new Date().toISOString();
  const updated = getOptionalCcRow(
    await sql<CcRow<"posts">[]>`
    update command_center.posts
    set status = 'posted', posted_at = ${now}, url = ${options.url?.trim() || null},
    updated_at = ${now}
    ${options.platformPostId === undefined ? sql`` : sql`, platform_post_id = ${options.platformPostId}`}
    ${options.expectedProviderPostId === undefined ? sql`` : sql`, publish_error = null, publish_request_started_at = null`}
    where id = ${options.postId}
    and status <> 'posted'
    ${
      options.expectedProviderPostId === undefined
        ? sql``
        : sql`
          and status in ('draft', 'scheduled')
          and publish_provider_post_id = ${options.expectedProviderPostId}
          and (publish_error is null or publish_error = ${UNIPOST_STATUS_TIMEOUT_MESSAGE})
        `
    }
      and (${options.manual !== true} or (publish_request_started_at is null
        and (publish_options is null or publish_claimed_at is null or publish_error is not null)))
    returning *
  `
  );
  if (updated === null && options.expectedProviderPostId !== undefined)
    return undefined;
  const post =
    updated ??
    requireCcRow(
      await sql<CcRow<"posts">[]>`
    select * from command_center.posts
    where id = ${options.postId}
  `
    );

  if (updated === null && options.manual && post.status !== "posted") {
    throw new Error(
      "CC is waiting for the publishing provider. Check its status before marking it posted."
    );
  }

  await sql`
    update command_center.reminders
    set done_at = ${now}
    where post_id = ${post.id}
      and kind = 'post'
      and done_at is null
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
  return post;
}
