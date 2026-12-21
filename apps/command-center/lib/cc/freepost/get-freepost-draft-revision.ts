import type { PostRow } from "@/lib/cc/data/cc-rows";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";

export function getFreepostDraftRevision(post: PostRow) {
  return JSON.stringify([
    post.title,
    post.body,
    post.hashtags,
    parsePostAssets(post.assets),
    post.target,
    post.link,
    post.original_ref,
  ]);
}
