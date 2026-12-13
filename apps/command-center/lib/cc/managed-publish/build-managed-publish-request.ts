import type { ManagedPost } from "./prepare-managed-post";

export function buildManagedPublishRequest(options: {
  post: ManagedPost;
  mediaUrls: string[];
  mediaIds: string[];
}) {
  const { settings, caption, title, media } = options.post;
  const destination = {
    account_id: settings.accountId,
    caption,
    ...(options.mediaIds.length > 0
      ? { media_ids: options.mediaIds }
      : { media_urls: options.mediaUrls }),
  };
  const platformOptions = (() => {
    switch (settings.kind) {
      case "linkedin":
        return undefined;
      case "instagram":
        return { mediaType: settings.mediaType };
      case "youtube":
        return {
          title,
          privacy_status: settings.visibility,
          made_for_kids: settings.madeForKids,
        };
      case "tiktok": {
        const isVideo = media.some((item) => item.kind === "video");
        return {
          privacy_level: settings.privacy,
          disable_comment: !settings.allowComments,
          ...(isVideo
            ? {
                upload_mode: "file_upload",
                disable_duet: !settings.allowDuet,
                disable_stitch: !settings.allowStitch,
              }
            : { photo_cover_index: 0 }),
          brand_organic_toggle: settings.ownBrand,
          brand_content_toggle: settings.paidPartnership,
        };
      }
    }
  })();
  return {
    platform_posts: [{ ...destination, platform_options: platformOptions }],
  };
}
