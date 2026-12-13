import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getMediaType } from "@/lib/cc/get-media-type";
import { getPostCopyText } from "@/lib/cc/get-post-copy-text";
import { getRepostMode } from "@/lib/cc/get-repost-mode";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";
import { PLATFORMS } from "@/lib/cc/platforms";
import type { PublishMedia } from "@/lib/cc/publish-media";

import type { ManagedPublishOptions } from "./options";

export type ManagedPost = {
  settings: ManagedPublishOptions;
  caption: string;
  title: string;
  media: PublishMedia[];
};

export function prepareManagedPost(input: {
  post: Pick<
    PostRow,
    "kind" | "repost_as" | "body" | "hashtags" | "title" | "assets"
  >;
  settings: ManagedPublishOptions;
}): { kind: "ok"; post: ManagedPost } | { kind: "error"; message: string } {
  const settings = input.settings;
  const platform = PLATFORMS[settings.kind];
  if (
    (input.post.kind !== "post" && input.post.kind !== "repost") ||
    getRepostMode(input.post) !== "post"
  ) {
    return {
      kind: "error",
      message: `CC can publish new ${platform.label} posts. Finish this reply or repost on ${platform.label}.`,
    };
  }
  const caption =
    settings.kind === "instagram" && settings.mediaType === "story"
      ? ""
      : getPostCopyText(input.post);
  if (Array.from(caption).length > platform.bodyLimit) {
    return {
      kind: "error",
      message: `Keep the ${platform.label} caption within ${platform.bodyLimit} characters.`,
    };
  }
  const title = input.post.title?.trim() ?? "";
  const media: PublishMedia[] = [];
  for (const asset of parsePostAssets(input.post.assets)) {
    if (asset.path === undefined) {
      return {
        kind: "error",
        message: `Upload ${asset.file} before auto-posting.`,
      };
    }
    const type = getMediaType(asset.path);
    if (type === undefined) {
      return {
        kind: "error",
        message: `${platform.label} cannot auto-post ${asset.file}.`,
      };
    }
    media.push({ ...type, path: asset.path, alt: asset.alt });
  }
  const videos = media.filter((item) => item.kind === "video");
  const usesJpegOrPng = (item: PublishMedia) =>
    item.mimeType === "image/jpeg" || item.mimeType === "image/png";
  const isSingleVideo = videos.length === 1 && media.length === 1;
  const error = (() => {
    switch (settings.kind) {
      case "instagram":
        if (settings.mediaType === "reels" && !isSingleVideo) {
          return "Attach one video for a Reel. Add any separate cover in Instagram.";
        }
        if (settings.mediaType === "story" && media.length !== 1) {
          return "Attach one image or video for an Instagram Story.";
        }
        if (
          media.length < 1 ||
          media.length > 10 ||
          media.some((item) => item.kind !== "video" && !usesJpegOrPng(item))
        ) {
          return "Instagram takes 1–10 JPEG, PNG or video attachments.";
        }
        return undefined;
      case "linkedin":
        if (media.length === 0 && caption.trim() === "") {
          return "Add text or media before posting to LinkedIn.";
        }
        return isSingleVideo ||
          (media.length <= 9 && media.every(usesJpegOrPng))
          ? undefined
          : "LinkedIn takes one video or up to nine JPEG or PNG images.";
      case "youtube":
        if (title === "" || Array.from(title).length > 100) {
          return "YouTube needs a title with 1–100 characters.";
        }
        return isSingleVideo
          ? undefined
          : "Attach one video for YouTube. Set a separate thumbnail in YouTube Studio.";
      case "tiktok":
        if (isSingleVideo) {
          return undefined;
        }
        return videos.length === 0 &&
          media.length >= 1 &&
          media.length <= 35 &&
          media.every(
            (item) =>
              item.mimeType === "image/jpeg" || item.mimeType === "image/webp"
          )
          ? undefined
          : "TikTok takes one video or 1–35 JPEG or WebP photos. Set a separate cover in TikTok.";
    }
  })();
  return error === undefined
    ? { kind: "ok", post: { settings, caption, title, media } }
    : { kind: "error", message: error };
}
