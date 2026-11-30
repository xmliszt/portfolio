"use server";

import { toCcPostFields } from "@/lib/cc/db/to-cc-post-fields";
import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { buildForkPost } from "@/lib/cc/build-fork-post";
import { syncPostReminders } from "@/lib/cc/data/sync-post-reminders";
import type { PlatformId } from "@/lib/cc/platforms";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

type ForkPostResult =
  | { kind: "ok"; postId: string }
  | { kind: "error"; message: string; openPostId: string | undefined };

/** Save the copy of `postId` on `platformId` that `buildForkPost` returns, as a new row (deleting a skipped repost it replaces), scheduled at `scheduledAt` or as a draft without it, and return its id, or the error with the post to open instead. */
export async function forkPost(options: {
  postId: string;
  platformId: PlatformId;
  scheduledAt: string | undefined;
}): Promise<ForkPostResult> {
  await requireCcOwner();
  const sql = getCcDatabase();
  const source = requireCcRow(
    await sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where id = ${options.postId}
  `
  );
  const existingRepost = getOptionalCcRow(
    await sql<Pick<CcRow<"posts">, "id" | "status">[]>`
    select id, status
    from command_center.posts
    where parent_post_id = ${source.id}
      and kind = 'repost'
  `
  );
  const fork = buildForkPost({
    source,
    platformId: options.platformId,
    existingRepost: existingRepost ?? undefined,
  });
  if (fork.kind === "error") return fork;

  const row = {
    ...fork.fields,
    variant: "mine",
    status: options.scheduledAt === undefined ? "draft" : "scheduled",
    scheduled_at:
      options.scheduledAt === undefined
        ? null
        : new Date(options.scheduledAt).toISOString(),
    scheduled_by: "user",
  };
  if (fork.kind === "replace") {
    await sql`
      delete from command_center.posts
      where id = ${fork.repostId}
        and status = 'skipped'
    `;
  }
  const saved = getOptionalCcRow(
    await sql<CcRow<"posts">[]>`
    insert into command_center.posts ${sql(toCcPostFields(row))}
    on conflict (parent_post_id) where kind = 'repost' do nothing
    returning *
  `
  );
  if (saved === null) {
    return {
      kind: "error",
      message: "This post already has a repost. Reload and open that one.",
      openPostId: undefined,
    };
  }

  await syncPostReminders({
    postId: saved.id,
    status: saved.status,
    kind: saved.kind,
    repostAs: saved.repost_as,
    parentPostId: saved.parent_post_id,
    campaignId: saved.campaign_id,
    scheduledAt: saved.scheduled_at,
    postedAt: saved.posted_at,
  });
  revalidatePath("/cc", "layout");
  return { kind: "ok", postId: saved.id };
}
