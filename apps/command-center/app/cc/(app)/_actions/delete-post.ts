"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { getDeleteBlocker } from "@/lib/cc/get-delete-blocker";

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
    with recursive roots as (
      select id
      from command_center.posts
      where id = ${post.id}
        or (${post.variant === "mine"} and variant_group = ${post.variant_group}::uuid
          and variant = 'chatgpt')
    ), tree as (
      select id from roots
      union
      select p.id
      from command_center.posts p join tree on tree.id = p.parent_post_id
    ), locked as (
      select p.id, p.kind, p.status, p.publish_claimed_at, p.publish_error, p.publish_request_started_at
      from command_center.posts p join tree on tree.id = p.id
      order by p.id
      for update of p
    )
    delete from command_center.posts
    where id in (select id from roots)
      and not exists (
        select 1 from locked
        where (status <> 'posted' and (publish_request_started_at is not null
          or (publish_claimed_at is not null and publish_error is null)))
          or (kind = 'repost' and status = 'posted' and id not in (select id from roots))
      )
    returning id
  `;
  if (deleted.length === 0) {
    return {
      kind: "error",
      message:
        "The post or a related post changed. Reload and check its status.",
    };
  }
  revalidatePath("/cc", "layout");
  return { kind: "ok" };
}
