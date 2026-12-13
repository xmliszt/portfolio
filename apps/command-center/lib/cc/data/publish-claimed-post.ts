import "server-only";

import { getBlueskyCredentials } from "@/lib/cc/bluesky/get-bluesky-credentials";
import { publishBlueskyPost } from "@/lib/cc/bluesky/publish-bluesky-post";
import { repostBlueskyPost } from "@/lib/cc/bluesky/repost-bluesky-post";
import { resolveBlueskyReplyRef } from "@/lib/cc/bluesky/resolve-bluesky-reply-ref";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { PARENT_NOT_AUTO_POSTED } from "@/lib/cc/get-auto-publish-state";
import { getRepostMode } from "@/lib/cc/get-repost-mode";
import { isNativeAutoPublishPlatform } from "@/lib/cc/is-native-auto-publish-platform";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { prepareRepostPublish } from "@/lib/cc/prepare-repost-publish";
import type { PublishResult } from "@/lib/cc/publish-result";
import type { GetCcAssetStorage } from "@/lib/cc/supabase/cc-asset-storage";
import { findThreadsMediaId } from "@/lib/cc/threads/find-threads-media-id";
import { publishThreadsPost } from "@/lib/cc/threads/publish-threads-post";
import { repostThreadsPost } from "@/lib/cc/threads/repost-threads-post";
import { getXUserCredentials } from "@/lib/cc/x/get-x-user-credentials";
import { parseXCommunityId } from "@/lib/cc/x/parse-x-community-id";
import { publishXPost } from "@/lib/cc/x/publish-x-post";
import { repostXPost } from "@/lib/cc/x/repost-x-post";
import { resolveXPostId } from "@/lib/cc/x/resolve-x-post-id";

import type { PostRow } from "./cc-rows";
import { getIntegration } from "./get-integration";
import { loadReplyTarget } from "./load-reply-target";
import { loadRepostOriginal } from "./load-repost-original";
import { markPostLive } from "./mark-post-live";
import { notifyPublishOutcome } from "./notify-publish-outcome";
import { submitManagedPublish } from "./submit-managed-publish";

type Resolved<T> =
  | { kind: "ok"; value: T }
  | { kind: "error"; message: string };

async function resolveThreadsMediaId(options: {
  post: Pick<PostRow, "platform_post_id" | "url">;
  accessToken: string;
}): Promise<Resolved<string>> {
  if (options.post.platform_post_id !== null) {
    return { kind: "ok", value: options.post.platform_post_id };
  }
  if (options.post.url === null) {
    return {
      kind: "error",
      message: "CC could not find that Threads post. Paste its live link.",
    };
  }
  const found = await findThreadsMediaId({
    accessToken: options.accessToken,
    permalink: options.post.url,
  });
  return found.kind === "ok" ? { kind: "ok", value: found.id } : found;
}

async function publishOnPlatform(options: {
  getAssetStorage: GetCcAssetStorage;
  post: PostRow;
  now: Date;
}): Promise<PublishResult> {
  const post = options.post;
  if (isManagedPublishPlatform(post.platform)) {
    return submitManagedPublish({ ...options, platform: post.platform });
  }
  if (!isNativeAutoPublishPlatform(post.platform)) {
    return { kind: "error", message: "CC cannot post on this platform." };
  }
  const original =
    getRepostMode(post) === "post"
      ? undefined
      : await loadRepostOriginal({ post });
  if (original?.kind === "error") return original;
  const preparedPublish = prepareRepostPublish({
    post,
    platformId: post.platform,
    original: original?.original,
  });
  if (preparedPublish.kind === "error") return preparedPublish;
  const { plan, prepared } = preparedPublish;
  const replyTarget = await loadReplyTarget({ post });
  if (replyTarget.kind === "error") return replyTarget;
  const target = replyTarget.kind === "ok" ? replyTarget.target : undefined;
  switch (post.platform) {
    case "x": {
      const credentials = getXUserCredentials();
      if (credentials === undefined) {
        return { kind: "error", message: "X posting is not set up in Vercel." };
      }
      if (plan.kind === "repost") {
        const originalId = resolveXPostId(plan.original);
        if (originalId.kind === "error") return originalId;
        return repostXPost({ credentials, postId: originalId.value });
      }
      const replyTo = target === undefined ? undefined : resolveXPostId(target);
      if (replyTo?.kind === "error") return replyTo;
      const communityId =
        target === undefined && post.target !== null
          ? parseXCommunityId(post.target)
          : undefined;
      if (
        target === undefined &&
        post.target !== null &&
        communityId === undefined
      ) {
        return {
          kind: "error",
          message:
            "The X community must be its id or its x.com/i/communities link.",
        };
      }
      return publishXPost({
        credentials,
        text: prepared.text,
        media: prepared.media,
        getAssetStorage: options.getAssetStorage,
        replyToId: replyTo?.value,
        communityId,
      });
    }
    case "threads": {
      const integration = await getIntegration({ provider: "threads" });
      if (
        integration === undefined ||
        (integration.expires_at !== null &&
          new Date(integration.expires_at) <= options.now)
      ) {
        return {
          kind: "error",
          message: "Threads is not connected. Reconnect it in CC.",
        };
      }
      const accessToken = integration.access_token;
      if (plan.kind === "repost") {
        const originalId = await resolveThreadsMediaId({
          post: plan.original,
          accessToken,
        });
        if (originalId.kind === "error") return originalId;
        return repostThreadsPost({
          accessToken,
          mediaId: originalId.value,
          permalink: plan.original.url ?? undefined,
        });
      }
      const originalId =
        plan.kind === "quote"
          ? await resolveThreadsMediaId({ post: plan.original, accessToken })
          : undefined;
      if (originalId?.kind === "error") return originalId;
      const replyTo =
        target === undefined
          ? undefined
          : await resolveThreadsMediaId({ post: target, accessToken });
      if (replyTo?.kind === "error") return replyTo;
      return publishThreadsPost({
        accessToken,
        text: prepared.text,
        media: prepared.media,
        getAssetStorage: options.getAssetStorage,
        topicTag: target === undefined ? prepared.topicTag : undefined,
        replyToId: replyTo?.value,
        quotePostId: originalId?.value,
      });
    }
    case "bluesky": {
      const credentials = getBlueskyCredentials();
      if (credentials === undefined) {
        return {
          kind: "error",
          message: "Bluesky posting is not set up in Vercel.",
        };
      }
      if (plan.kind === "repost") {
        const originalRef = await resolveBlueskyReplyRef({
          uri: plan.original.platform_post_id,
          url: plan.original.url,
        });
        if (originalRef.kind === "error") return originalRef;
        return repostBlueskyPost({
          ...credentials,
          subject: originalRef.ref.parent,
          originalUrl: plan.original.url ?? undefined,
        });
      }
      const originalRef =
        plan.kind === "quote"
          ? await resolveBlueskyReplyRef({
              uri: plan.original.platform_post_id,
              url: plan.original.url,
            })
          : undefined;
      if (originalRef?.kind === "error") return originalRef;
      const replyTo =
        target === undefined
          ? undefined
          : await resolveBlueskyReplyRef({
              uri: target.platform_post_id,
              url: target.url,
            });
      if (replyTo?.kind === "error") return replyTo;
      return publishBlueskyPost({
        ...credentials,
        text: prepared.text,
        media: prepared.media,
        getAssetStorage: options.getAssetStorage,
        replyTo: replyTo?.ref,
        quote: originalRef?.ref.parent,
      });
    }
    default: {
      const unhandled: never = post.platform;
      return unhandled;
    }
  }
}

/** Publish a post this run has claimed through `publish_claimed_at`: store the platform's post id as soon as it exists, then mark the post live and re-arm its replies that failed only because it had not posted; on failure store `publish_error`, keeping the claim so no later run posts it twice; message the owner either way. */
export async function publishClaimedPost(options: {
  getAssetStorage: GetCcAssetStorage;
  post: PostRow;
  now: Date;
}) {
  const sql = getCcDatabase();
  const result = await publishOnPlatform(options).catch(
    (error: unknown): PublishResult => ({
      kind: "error",
      message: isManagedPublishPlatform(options.post.platform)
        ? "CC could not finish submitting this post. Check the provider before posting again."
        : error instanceof Error
          ? error.message
          : String(error),
    })
  );
  switch (result.kind) {
    case "ok": {
      await sql`
        update command_center.posts
        set platform_post_id = ${result.platformPostId}
        where id = ${options.post.id}
      `;
      await sql`
        update command_center.posts
        set url = ${result.url ?? null}
        where id = ${options.post.id}
          and status <> 'posted'
      `;
      await markPostLive({
        postId: options.post.id,
        url: result.url,
        platformPostId: result.platformPostId,
      });
      await sql`
        update command_center.posts
        set publish_claimed_at = null, publish_error = null
        where parent_post_id = ${options.post.id}
          and status = 'scheduled'
          and publish_error = ${PARENT_NOT_AUTO_POSTED}
          and platform_post_id is null
      `;
      await notifyPublishOutcome({
        post: options.post,
        now: options.now,
        outcome: { kind: "posted", url: result.url },
      });
      return result;
    }
    case "pending":
      return result;
    case "error": {
      const failed = await sql<Pick<PostRow, "publish_request_started_at">[]>`
        update command_center.posts
        set publish_error = ${result.message}
        where id = ${options.post.id}
          ${
            isManagedPublishPlatform(options.post.platform)
              ? sql`
            and publish_claimed_at = ${options.post.publish_claimed_at}::text::timestamptz
            and status in ('draft', 'scheduled')
            and publish_provider_post_id is null
            and platform_post_id is null
          `
              : sql``
          }
        returning publish_request_started_at
      `;
      if (failed.length === 0) return { kind: "pending" } as const;
      await notifyPublishOutcome({
        post: options.post,
        now: options.now,
        outcome: {
          kind: "failed",
          error: result.message,
          uncertain: failed.some(
            (row) => row.publish_request_started_at !== null
          ),
        },
      });
      return result;
    }
    default: {
      const unhandled: never = result;
      return unhandled;
    }
  }
}
