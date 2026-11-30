"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { getDeleteBlocker } from "@/lib/cc/get-delete-blocker";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

type DeletePostResult = { kind: "ok" } | { kind: "error"; message: string };

/** Delete `postId` and, for a `mine` post, its `chatgpt` version in the same `variant_group`; refuse when `getDeleteBlocker` names a reason or CC claims the post meanwhile. */
export async function deletePost(options: {
  postId: string;
}): Promise<DeletePostResult> {
  await requireCcOwner();
  const sql = getCcDatabase();
  const post = getOptionalCcRow(
    await sql<
      Pick<
        CcRow<"posts">,
        | "id"
        | "status"
        | "variant"
        | "variant_group"
        | "publish_claimed_at"
        | "publish_error"
      >[]
    >`
    select id, status, variant, variant_group, publish_claimed_at, publish_error
    from command_center.posts
    where id = ${options.postId}
  `
  );
  if (post === null) return { kind: "ok" };
  const children = await sql<
    Pick<
      CcRow<"posts">,
      "kind" | "status" | "publish_claimed_at" | "publish_error"
    >[]
  >`
    select kind, status, publish_claimed_at, publish_error
    from command_center.posts
    where parent_post_id = ${post.id}
  `;
  const blocker = getDeleteBlocker({ post, children });
  if (blocker !== undefined) return { kind: "error", message: blocker };

  const deleted = await sql`
    delete from command_center.posts
    where id = ${post.id} and publish_claimed_at is not distinct from ${post.publish_claimed_at}::timestamptz
    returning id
  `;
  if (deleted.length === 0) {
    return { kind: "error", message: "CC is posting this right now." };
  }
  if (post.variant === "mine" && post.variant_group !== null) {
    await sql`
      delete from command_center.posts
      where variant_group = ${post.variant_group}
        and variant = 'chatgpt'
    `;
  }
  revalidatePath("/cc", "layout");
  return { kind: "ok" };
}
