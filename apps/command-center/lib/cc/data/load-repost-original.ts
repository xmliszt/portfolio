import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { toOriginalPost } from "@/lib/cc/to-original-post";

import type { PostRow } from "./cc-rows";

/** Return the live original a `kind: "repost"` row reposts (the post its `original_ref` names, else its `parent_post_id` row followed past plain reposts to the post they repost), or why there is none. */
export async function loadRepostOriginal(options: {
  post: PostRow;
}): Promise<
  | { kind: "ok"; original: Pick<PostRow, "platform_post_id" | "url"> }
  | { kind: "error"; message: string }
> {
  if (options.post.original_ref !== null) {
    return { kind: "ok", original: toOriginalPost(options.post.original_ref) };
  }
  if (options.post.parent_post_id === null) {
    return { kind: "error", message: "This repost has no original post." };
  }
  const sql = getCcDatabase();
  const original = getOptionalCcRow(
    await sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where id = ${options.post.parent_post_id}
  `
  );
  if (
    original !== null &&
    original.kind === "repost" &&
    original.repost_as === "repost"
  ) {
    return loadRepostOriginal({ post: original });
  }
  if (original === null || original.status !== "posted") {
    return {
      kind: "error",
      message:
        "The original post is not live, so there is nothing to quote or repost.",
    };
  }
  return { kind: "ok", original };
}
