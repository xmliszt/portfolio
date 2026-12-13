"use server";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { signAssetUrls } from "@/lib/cc/data/sign-asset-urls";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getMediaType } from "@/lib/cc/get-media-type";
import { getManagedAccounts } from "@/lib/cc/managed-publish/get-managed-accounts";
import { getTikTokPublishOptions } from "@/lib/cc/managed-publish/get-tiktok-publish-options";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";
import { PLATFORMS } from "@/lib/cc/platforms";
import { getCcOwnerStorage } from "@/lib/cc/supabase/get-cc-owner-storage";

export async function getManagedPublishSetup(options: {
  postId: string;
  accountId?: string;
}) {
  await requireCcOwner();
  const sql = getCcDatabase();
  const [post] = await sql<Pick<PostRow, "platform" | "assets">[]>`
    select platform, assets
    from command_center.posts
    where id = ${options.postId}
  `;
  if (post === undefined || !isManagedPublishPlatform(post.platform)) {
    return {
      kind: "error",
      message: "This post does not use a publishing provider.",
    } as const;
  }
  const result = await getManagedAccounts(post.platform);
  if (result.kind === "error")
    return { kind: "error", message: result.message } as const;
  if (result.accounts.length === 0) {
    return {
      kind: "error",
      message: `Connect ${PLATFORMS[post.platform].label} in UniPost.`,
    } as const;
  }
  const account =
    result.accounts.find((row) => row.id === options.accountId) ??
    (result.accounts.length === 1 ? result.accounts.at(0) : undefined);
  if (post.platform !== "tiktok" || account === undefined) {
    return {
      kind: "ok",
      accounts: result.accounts,
      account,
      tiktok: undefined,
      videoUrl: undefined,
    } as const;
  }
  const video = parsePostAssets(post.assets).find(
    (asset) => getMediaType(asset.path ?? asset.file)?.kind === "video"
  );
  const [tiktok, signed] = await Promise.all([
    getTikTokPublishOptions({
      accountId: account.id,
      mediaType: video === undefined ? "photo" : "video",
    }),
    signAssetUrls({
      paths: video?.path === undefined ? [] : [video.path],
      expiresInS: 20 * 60,
      isDownload: false,
      getAssetStorage: getCcOwnerStorage,
    }),
  ]);
  const videoUrl = video?.path === undefined ? undefined : signed[video.path];
  return {
    kind: "ok",
    accounts: result.accounts,
    account,
    tiktok,
    videoUrl,
  } as const;
}
