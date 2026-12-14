import { countPostCharacters } from "@/lib/cc/count-post-characters";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getMediaType } from "@/lib/cc/get-media-type";
import { getPostCopyText } from "@/lib/cc/get-post-copy-text";
import { getRepostMode } from "@/lib/cc/get-repost-mode";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";

type Draft = { title: string; content: string } & (
  | { kind: "images"; paths: string[] }
  | { kind: "video"; path: string; cover: string | undefined }
);

export function prepareXiaohongshuDraft(
  post: Pick<
    PostRow,
    "kind" | "repost_as" | "title" | "body" | "hashtags" | "assets"
  >
): { kind: "error"; message: string } | { kind: "ok"; draft: Draft } {
  if (
    (post.kind !== "post" && post.kind !== "repost") ||
    getRepostMode(post) !== "post"
  ) {
    return {
      kind: "error",
      message: "Choose an original Xiaohongshu note to open in the app.",
    };
  }
  const title = post.title?.trim() ?? "";
  const content = getPostCopyText(post);
  if (
    countPostCharacters({
      text: title,
      platformId: "xiaohongshu",
      field: "title",
    }) > 20 ||
    countPostCharacters({ text: content, platformId: "xiaohongshu" }) > 1_000
  ) {
    return {
      kind: "error",
      message:
        "Keep the title within 20 Xiaohongshu units and the caption within 1,000 characters, including hashtags.",
    };
  }
  const images: string[] = [];
  const videos: string[] = [];
  for (const asset of parsePostAssets(post.assets)) {
    if (!asset.path) {
      return { kind: "error", message: `Upload ${asset.file} to CC first.` };
    }
    const type = getMediaType(asset.path);
    if (type?.kind === "image") {
      images.push(asset.path);
    } else if (type?.kind === "video") {
      videos.push(asset.path);
    } else {
      return {
        kind: "error",
        message: `Xiaohongshu draft transfer cannot use ${asset.file}.`,
      };
    }
  }
  const video = videos.at(0);
  if (video !== undefined && videos.length === 1 && images.length <= 1) {
    return {
      kind: "ok",
      draft: {
        kind: "video",
        title,
        content,
        path: video,
        cover: images.at(0),
      },
    };
  }
  if (videos.length === 0 && images.length >= 1 && images.length <= 18) {
    return {
      kind: "ok",
      draft: { kind: "images", title, content, paths: images },
    };
  }
  return {
    kind: "error",
    message: "Attach 1–18 images, or one video with an optional cover image.",
  };
}
