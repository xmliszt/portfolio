"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { buildReplyPost } from "@/lib/cc/build-reply-post";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { toCcPostFields } from "@/lib/cc/db/to-cc-post-fields";

type AddReplyResult =
  | { kind: "ok"; postId: string }
  | { kind: "error"; message: string };

/** Insert the empty reply `buildReplyPost` returns under `parentId` and return its id, or why the post cannot take one. */
export async function addReply(options: {
  parentId: string;
}): Promise<AddReplyResult> {
  await requireCcOwner();
  const sql = getCcDatabase();
  const parent = requireCcRow(
    await sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where id = ${options.parentId}
  `
  );
  const replies = await sql<Pick<CcRow<"posts">, "status" | "scheduled_at">[]>`
    select status, scheduled_at
    from command_center.posts
    where parent_post_id = ${parent.id}
      and kind in ('reply', 'comment')
  `;
  const reply = buildReplyPost({ parent, replies, now: new Date() });
  if (reply.kind === "error") return reply;
  const saved = requireCcRow(
    await sql<Pick<CcRow<"posts">, "id">[]>`
    insert into command_center.posts ${sql(toCcPostFields(reply.fields))}
    returning id
  `
  );
  revalidatePath("/cc", "layout");
  return { kind: "ok", postId: saved.id };
}
