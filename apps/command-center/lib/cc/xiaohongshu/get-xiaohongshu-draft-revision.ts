import "server-only";

import { createHash } from "node:crypto";

import type { PostRow } from "@/lib/cc/data/cc-rows";

export function getXiaohongshuDraftRevision(
  post: Pick<
    PostRow,
    "kind" | "repost_as" | "title" | "body" | "hashtags" | "assets"
  >
) {
  const draft = [
    post.kind,
    post.repost_as,
    post.title,
    post.body,
    post.hashtags,
    post.assets,
  ];
  return createHash("sha256").update(JSON.stringify(draft)).digest("hex");
}
