"use server";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getMediaType } from "@/lib/cc/get-media-type";
import { getManagedAccounts } from "@/lib/cc/managed-publish/get-managed-accounts";
import { getTikTokPublishOptions } from "@/lib/cc/managed-publish/get-tiktok-publish-options";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";
import { PLATFORMS } from "@/lib/cc/platforms";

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
  const tiktok =
    post.platform === "tiktok" && account !== undefined
      ? await getTikTokPublishOptions({
          accountId: account.id,
          mediaType: parsePostAssets(post.assets).some(
            (asset) => getMediaType(asset.path ?? asset.file)?.kind === "video"
          )
            ? "video"
            : "photo",
        })
      : undefined;
  return { kind: "ok", accounts: result.accounts, account, tiktok } as const;
}
