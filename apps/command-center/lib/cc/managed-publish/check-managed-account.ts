import "server-only";

import { PLATFORMS } from "@/lib/cc/platforms";

import { getManagedAccounts } from "./get-managed-accounts";
import { getTikTokPublishOptions } from "./get-tiktok-publish-options";
import type { ManagedPost } from "./prepare-managed-post";

export async function checkManagedAccount(post: ManagedPost) {
  const settings = post.settings;
  const result = await getManagedAccounts(settings.kind);
  if (result.kind === "error") return result.message;
  if (!result.accounts.some((account) => account.id === settings.accountId)) {
    return `Reconnect the selected ${PLATFORMS[settings.kind].label} account in UniPost.`;
  }
  if (settings.kind !== "tiktok") return undefined;
  const isVideo = post.media.some((item) => item.kind === "video");
  const creator = await getTikTokPublishOptions({
    accountId: settings.accountId,
    mediaType: isVideo ? "video" : "photo",
  });
  if (creator.kind === "error") return creator.message;
  if (isVideo && settings.videoDurationS === undefined) {
    return "CC could not verify the TikTok video duration. Open the post in Composer and review it again.";
  }
  if (
    isVideo &&
    settings.videoDurationS !== undefined &&
    creator.maxVideoDurationS !== undefined &&
    settings.videoDurationS > creator.maxVideoDurationS
  ) {
    return `This TikTok account allows videos up to ${creator.maxVideoDurationS} seconds.`;
  }
  return creator.privacy.includes(settings.privacy) &&
    (!settings.allowComments || creator.canComment) &&
    (!settings.allowDuet || creator.canDuet) &&
    (!settings.allowStitch || creator.canStitch)
    ? undefined
    : "This TikTok account’s publishing options changed. Review the settings and try again.";
}
