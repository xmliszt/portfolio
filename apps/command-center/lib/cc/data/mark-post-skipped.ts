import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

import { syncPostReminders } from "./sync-post-reminders";

/** Mark an unposted post and its unposted replies and comments as skipped, drop their unsent reminders, and return the skipped post, or `undefined` when there is no unposted post with `postId`. */
export async function markPostSkipped(options: { postId: string }) {
  const sql = getCcDatabase();
  const update = { status: "skipped", updated_at: new Date().toISOString() };
  const post = getOptionalCcRow(
    await sql<CcRow<"posts">[]>`
    update command_center.posts
    set ${sql(update)}
    where id = ${options.postId}
      and publish_request_started_at is null
      and (publish_options is null or publish_claimed_at is null or publish_error is not null)
      and status <> 'posted'
    returning *
  `
  );
  if (post === null) return undefined;
  const children = await sql<CcRow<"posts">[]>`
    update command_center.posts
    set ${sql(update)}
    where parent_post_id = ${post.id}
      and kind in ('reply', 'comment')
      and status <> 'posted'
    returning *
  `;

  await Promise.all(
    [post, ...children].map((row) =>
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
  return post;
}
