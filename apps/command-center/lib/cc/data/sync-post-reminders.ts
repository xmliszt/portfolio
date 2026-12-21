import "server-only";

import uniq from "lodash/uniq.js";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { type CcTransaction, getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { isTrackedPost } from "@/lib/cc/is-tracked-post";
import { planPostReminders } from "@/lib/cc/plan-post-reminders";

/** Bring a post's reminders in line with its schedule: for posts `isTrackedPost` leaves out delete the unsent ones and close the sent ones; otherwise delete unsent reminders of kinds no longer planned, replace a "post" reminder whose `fire_at` no longer matches the schedule and upsert the other planned ones without touching those already sent. */
export async function syncPostReminders(options: {
  postId: string;
  status: string;
  kind: string;
  repostAs: string;
  parentPostId: string | null;
  campaignId: string | null;
  scheduledAt: string | null;
  postedAt: string | null;
  transaction?: CcTransaction;
}) {
  const database = getCcDatabase();
  const sql = options.transaction ?? database;
  const scheduledAt = options.scheduledAt ?? options.postedAt;
  if (!isTrackedPost(options) || scheduledAt === null) {
    await sql`
      delete from command_center.reminders
      where post_id = ${options.postId}
        and sent_at is null
    `;
    await sql`
      update command_center.reminders
      set done_at = ${new Date().toISOString()}
      where post_id = ${options.postId}
        and done_at is null
    `;
    return;
  }

  const planned = planPostReminders({
    scheduledAt: new Date(scheduledAt),
    postedAt:
      options.postedAt === null ? undefined : new Date(options.postedAt),
  });
  await sql`
    delete from command_center.reminders
    where post_id = ${options.postId}
      and sent_at is null
      and kind <> all(${database.textArray(uniq(planned.map((reminder) => reminder.kind)))}::text[])
  `;
  const plannedPost = planned.find((reminder) => reminder.kind === "post");
  if (plannedPost !== undefined) {
    await sql`
      delete from command_center.reminders
      where post_id = ${options.postId}
        and kind = 'post'
        and fire_at <> ${plannedPost.fireAt.toISOString()}
    `;
  }
  const sent = await sql<Pick<CcRow<"reminders">, "kind" | "checkpoint">[]>`
    select kind, checkpoint
    from command_center.reminders
    where post_id = ${options.postId}
      and sent_at is not null
  `;

  const rows = planned
    .filter(
      (reminder) =>
        !sent.some(
          (row) =>
            row.kind === reminder.kind && row.checkpoint === reminder.checkpoint
        )
    )
    .map((reminder) => ({
      post_id: options.postId,
      kind: reminder.kind,
      checkpoint: reminder.checkpoint,
      fire_at: reminder.fireAt.toISOString(),
    }));
  if (rows.length === 0) return;
  await sql`
    insert into command_center.reminders ${sql(rows)}
    on conflict (post_id, kind, checkpoint) do update
    set fire_at = excluded.fire_at
  `;
}
