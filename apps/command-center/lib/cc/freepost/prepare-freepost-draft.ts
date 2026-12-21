import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getMediaType } from "@/lib/cc/get-media-type";
import { getPostCopyText } from "@/lib/cc/get-post-copy-text";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";

export function prepareFreepostDraft(options: {
  post: PostRow;
  coverIndex: number | null;
}) {
  const post = options.post;
  const title = post.title ?? "";
  const content = getPostCopyText({ body: post.body, hashtags: post.hashtags });
  if (!title.trim() || Array.from(title).length > 20) {
    return {
      kind: "error",
      message: "Add a Xiaohongshu title of up to 20 characters.",
    } as const;
  }
  if (content.length > 1000) {
    return {
      kind: "error",
      message: "Keep the caption and hashtags within 1,000 UTF-16 code units.",
    } as const;
  }
  if ((content.match(/(?:^|\s)#\S+/gu)?.length ?? 0) > 10) {
    return {
      kind: "error",
      message: "Use up to 10 space-separated #topics in the caption.",
    } as const;
  }
  if (
    [post.link, post.target, post.original_ref].some((value) => value?.trim())
  ) {
    return {
      kind: "error",
      message:
        "Use Creator Center for separate links, targets or original-post references.",
    } as const;
  }

  const assets = parsePostAssets(post.assets);
  if (
    !Array.isArray(post.assets) ||
    post.assets.length !== assets.length ||
    assets.length === 0 ||
    assets.length > 18
  ) {
    return {
      kind: "error",
      message: "Attach 1–18 images, or one video with an optional cover.",
    } as const;
  }
  const media = assets.flatMap((asset) => {
    const type = getMediaType(asset.file);
    return asset.path && type && type.kind !== "gif"
      ? [{ ...type, file: asset.file, path: asset.path }]
      : [];
  });
  if (media.length !== assets.length) {
    return {
      kind: "error",
      message:
        "Upload each attachment as a JPEG, PNG, WebP, MP4 or MOV file. Use Creator Center for other formats.",
    } as const;
  }
  if (
    assets.some(
      (asset, index) => asset.alt.trim() && media.at(index)?.kind !== "video"
    )
  ) {
    return {
      kind: "error",
      message:
        "Freepost cannot send Xiaohongshu image or cover alt text. Use Creator Center for this draft.",
    } as const;
  }

  const cover =
    options.coverIndex === null ? undefined : media.at(options.coverIndex);
  const attachments = media.filter((_, index) => index !== options.coverIndex);
  const videoCount = attachments.filter(
    (asset) => asset.kind === "video"
  ).length;
  if (
    options.coverIndex !== null &&
    (!Number.isInteger(options.coverIndex) ||
      options.coverIndex < 0 ||
      cover?.kind !== "image" ||
      attachments.length !== 1 ||
      videoCount !== 1)
  ) {
    return {
      kind: "error",
      message: "Choose one image as the cover for a single video.",
    } as const;
  }
  if (videoCount > 0 && attachments.length !== 1) {
    return {
      kind: "error",
      message:
        "For a video note, attach one video and select the image as its cover.",
    } as const;
  }
  const omittedVideoAlt = assets.find(
    (asset, index) => media.at(index)?.kind === "video" && asset.alt.trim()
  )?.alt;
  return {
    kind: "ok",
    title,
    content,
    attachments,
    cover,
    ...(omittedVideoAlt ? { omittedVideoAlt } : {}),
  } as const;
}
