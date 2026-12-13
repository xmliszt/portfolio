import "server-only";

import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { buildManagedPublishRequest } from "@/lib/cc/managed-publish/build-managed-publish-request";
import { checkManagedAccount } from "@/lib/cc/managed-publish/check-managed-account";
import type { ManagedPublishPlatform } from "@/lib/cc/managed-publish/platforms";
import { prepareManagedPost } from "@/lib/cc/managed-publish/prepare-managed-post";
import { readManagedPublishOptions } from "@/lib/cc/managed-publish/read-managed-publish-options";
import { readProviderPostId } from "@/lib/cc/managed-publish/read-provider-post-id";
import { requestUniPost } from "@/lib/cc/managed-publish/request-unipost";
import { uploadUniPostVideo } from "@/lib/cc/managed-publish/upload-unipost-video";
import { validateUniPostRequest } from "@/lib/cc/managed-publish/validate-unipost-request";
import type { PublishResult } from "@/lib/cc/publish-result";
import type { GetCcAssetStorage } from "@/lib/cc/supabase/cc-asset-storage";

import { signAssetUrls } from "./sign-asset-urls";

const MEDIA_LINK_EXPIRES_IN_S = 48 * 60 * 60;

export async function submitManagedPublish(options: {
  post: PostRow;
  platform: ManagedPublishPlatform;
  getAssetStorage: GetCcAssetStorage;
}): Promise<PublishResult> {
  const { post, platform } = options;
  const settings = readManagedPublishOptions({
    platform,
    value: post.publish_options,
  });
  if (settings === undefined) {
    return {
      kind: "error",
      message: "Review this post’s publishing options in Composer.",
    };
  }
  const prepared = prepareManagedPost({ post, settings });
  if (prepared.kind === "error") return prepared;
  const accountError = await checkManagedAccount(prepared.post);
  if (accountError !== undefined)
    return { kind: "error", message: accountError };
  const mediaPaths = prepared.post.media.map((item) => item.path);
  const signed = await signAssetUrls({
    paths: mediaPaths,
    expiresInS: MEDIA_LINK_EXPIRES_IN_S,
    isDownload: false,
    getAssetStorage: options.getAssetStorage,
  });
  const mediaUrls = mediaPaths.flatMap((path) =>
    signed[path] ? [signed[path]] : []
  );
  if (mediaUrls.length !== mediaPaths.length) {
    return {
      kind: "error",
      message: "CC could not find every attached media file. Upload it again.",
    };
  }
  const video = prepared.post.media.find((item) => item.kind === "video");
  const upload =
    platform === "tiktok" && video !== undefined
      ? await uploadUniPostVideo({
          sourceUrl: signed[video.path],
          mimeType: video.mimeType,
          filename: video.path.split("/").at(-1) ?? video.path,
        })
      : undefined;
  if (upload?.kind === "error") return upload;
  const body = buildManagedPublishRequest({
    post: prepared.post,
    mediaUrls,
    mediaIds: upload === undefined ? [] : [upload.id],
  });
  const invalid = await validateUniPostRequest(body);
  if (invalid !== undefined) return { kind: "error", message: invalid };
  const sql = getCcDatabase();
  const started = await sql`
    update command_center.posts
    set publish_request_started_at = now(), publish_provider_request = ${sql.json(body)}
    where id = ${post.id}
      and status in ('draft', 'scheduled')
      and publish_claimed_at = ${post.publish_claimed_at}::text::timestamptz
      and publish_request_started_at is null
      and publish_error is null
    returning id
  `;
  if (started.length === 0) return { kind: "pending" };
  const response = await requestUniPost({
    path: "/posts",
    body,
    idempotencyKey: `${post.id}:${Date.parse(post.publish_claimed_at ?? "")}`,
  });
  if (response.kind === "error") {
    if (!response.uncertain) {
      await sql`
        update command_center.posts
        set publish_request_started_at = null, publish_provider_request = null
        where id = ${post.id} and publish_claimed_at = ${post.publish_claimed_at}::text::timestamptz
      `;
    }
    return {
      kind: "error",
      message: response.uncertain
        ? `${response.message} Check UniPost before posting again.`
        : response.message,
    };
  }
  const providerPostId = readProviderPostId(response.data);
  if (providerPostId === undefined) {
    return {
      kind: "error",
      message: `UniPost did not return a submission ID. Check its post history before posting again.`,
    };
  }
  await sql`
    update command_center.posts
    set publish_provider_post_id = ${providerPostId}, publish_status_checked_at = null,
        publish_provider_request = null, publish_error = null
    where id = ${post.id}
      and publish_claimed_at = ${post.publish_claimed_at}::text::timestamptz
      and status in ('draft', 'scheduled')
  `;
  return { kind: "pending" };
}
