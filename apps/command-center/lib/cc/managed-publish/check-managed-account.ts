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
  const creator = await getTikTokPublishOptions({
    accountId: settings.accountId,
    mediaType: post.media.some((item) => item.kind === "video")
      ? "video"
      : "photo",
  });
  if (creator.kind === "error") return creator.message;
  return creator.privacy.includes(settings.privacy) &&
    (!settings.allowComments || creator.canComment) &&
    (!settings.allowDuet || creator.canDuet) &&
    (!settings.allowStitch || creator.canStitch)
    ? undefined
    : "This TikTok account’s publishing options changed. Review the settings and try again.";
}
