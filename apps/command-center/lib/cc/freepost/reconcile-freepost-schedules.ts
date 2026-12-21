import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

import { updateFreepostSchedule } from "./update-freepost-schedule";

export async function reconcileFreepostSchedules(options: { now: Date }) {
  if (!process.env.CC_FREEPOST_API_KEY?.trim())
    return { published: 0, failed: 0 };
  const sql = getCcDatabase();
  const checkBefore = new Date(options.now.getTime() - 60_000);
  const posts = await sql<{ id: string; operation_id: string }[]>`
    update command_center.posts
    set publish_status_checked_at = ${options.now}
    where id in (
      select id from command_center.posts
      where platform = 'xiaohongshu' and status = 'scheduled'
        and publish_request_started_at is not null
        and publish_options->>'provider' = 'freepost'
        and publish_options->>'kind' in ('submitting', 'queued', 'unknown')
        and (publish_status_checked_at is null or publish_status_checked_at < ${checkBefore})
      order by publish_status_checked_at asc nulls first, id
      limit 6
      for update skip locked
    )
    returning id, publish_options->>'operationId' operation_id
  `;
  let published = 0;
  let failed = 0;
  for (const post of posts) {
    const result = await updateFreepostSchedule({
      postId: post.id,
      operationId: post.operation_id,
      command: "check",
    }).catch(() => ({ kind: "failed" }) as const);
    if (result.kind === "published") published++;
    if (result.kind === "failed") failed++;
  }
  return { published, failed };
}
