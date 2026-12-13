"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { NativeAutoPublishPlatformId } from "@/lib/cc/auto-publish-platforms";
import { createBlueskySession } from "@/lib/cc/bluesky/create-bluesky-session";
import { findOversizedBlueskyImage } from "@/lib/cc/bluesky/find-oversized-bluesky-image";
import { getBlueskyCredentials } from "@/lib/cc/bluesky/get-bluesky-credentials";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getIntegration } from "@/lib/cc/data/get-integration";
import { loadRepostOriginal } from "@/lib/cc/data/load-repost-original";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { getReplyAutoPublishError } from "@/lib/cc/get-reply-auto-publish-error";
import { getRepostMode } from "@/lib/cc/get-repost-mode";
import { isAutoPublishPlatform } from "@/lib/cc/is-auto-publish-platform";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import type { ManagedPublishOptions } from "@/lib/cc/managed-publish/options";
import { validateManagedPublish } from "@/lib/cc/managed-publish/validate-managed-publish";
import { prepareRepostPublish } from "@/lib/cc/prepare-repost-publish";
import { getCcOwnerStorage } from "@/lib/cc/supabase/get-cc-owner-storage";
import { checkThreadsPublishing } from "@/lib/cc/threads/check-threads-publishing";
import { getXUserCredentials } from "@/lib/cc/x/get-x-user-credentials";
import { parseXCommunityId } from "@/lib/cc/x/parse-x-community-id";

type SetAutoPublishResult = { kind: "ok" } | { kind: "error"; message: string };

const MIN_LEAD_MS = 60_000;

async function getSetupError(platform: NativeAutoPublishPlatformId) {
  switch (platform) {
    case "x":
      return getXUserCredentials() === undefined
        ? "X posting is not set up: add the four CC_X_* keys in Vercel."
        : undefined;
    case "threads": {
      const integration = await getIntegration({ provider: "threads" });
      if (integration === undefined) {
        return "Connect Threads on the Overview page first.";
      }
      const checked = await checkThreadsPublishing({
        accessToken: integration.access_token,
      });
      if (checked.kind === "ok") return undefined;
      return checked.reason === "permission" || checked.reason === "token"
        ? "Reconnect Threads on the Overview page so CC may post."
        : `Threads did not answer: ${checked.message}`;
    }
    case "bluesky": {
      const credentials = getBlueskyCredentials();
      if (credentials === undefined) {
        return "Bluesky posting is not set up: add CC_BLUESKY_HANDLE and CC_BLUESKY_APP_PASSWORD in Vercel.";
      }
      const session = await createBlueskySession(credentials);
      return session.kind === "ok"
        ? undefined
        : `Bluesky sign-in failed: ${session.message}`;
    }
    default: {
      const unhandled: never = platform;
      return unhandled;
    }
  }
}

/** Turn CC's auto-posting of a scheduled post on or off, clearing an earlier failure either way and, when off, reopening its unsent "post" reminder; refuse to turn it on for a post that is not scheduled in the future (for a reply or comment to a CC post, one `getReplyAutoPublishError` refuses), an X post whose `target` is not a community, a platform that is not set up or may not post, or a post the platform would reject, and refuse either change while CC is posting it or after the platform took it. */
export async function setAutoPublish(options: {
  postId: string;
  isOn: boolean;
  publishOptions?: unknown;
  displayedUpdatedAt?: string;
}): Promise<SetAutoPublishResult> {
  await requireCcOwner();
  const sql = getCcDatabase();
  const post = requireCcRow(
    await sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where id = ${options.postId}
  `
  );
  if (post.platform_post_id !== null) {
    return {
      kind: "error",
      message: "CC posted this; it will show as live within 10 minutes.",
    };
  }
  if (post.status !== "draft" && post.status !== "scheduled") {
    return { kind: "error", message: "This post is no longer scheduled." };
  }
  if (
    post.publish_request_started_at !== null ||
    (post.publish_claimed_at !== null && post.publish_error === null)
  ) {
    return { kind: "error", message: "CC is posting this right now." };
  }
  let managedSettings: ManagedPublishOptions | undefined;
  if (options.isOn) {
    if (!isAutoPublishPlatform(post.platform)) {
      return {
        kind: "error",
        message: "CC cannot auto-post on this platform.",
      };
    }
    const timingError = await (async () => {
      if (
        (post.kind === "reply" || post.kind === "comment") &&
        post.original_ref === null
      ) {
        const parent =
          post.parent_post_id === null
            ? null
            : getOptionalCcRow(
                await sql<
                  Pick<
                    CcRow<"posts">,
                    "status" | "scheduled_at" | "posted_at" | "auto_publish"
                  >[]
                >`
            select status, scheduled_at, posted_at, auto_publish
            from command_center.posts
            where id = ${post.parent_post_id}
          `
              );
        return post.status === "scheduled"
          ? getReplyAutoPublishError({
              reply: post,
              parent: parent ?? undefined,
              now: new Date(),
            })
          : "Schedule this reply's parent post so the reply is scheduled with it.";
      }
      return post.status !== "scheduled" ||
        post.scheduled_at === null ||
        new Date(post.scheduled_at).getTime() < Date.now() + MIN_LEAD_MS
        ? "Schedule the post for a future time first, or use Post now."
        : undefined;
    })();
    if (timingError !== undefined) {
      return { kind: "error", message: timingError };
    }
    const isTopLevel = post.kind === "post" || post.kind === "repost";
    if (
      post.platform === "x" &&
      isTopLevel &&
      post.target !== null &&
      parseXCommunityId(post.target) === undefined
    ) {
      return {
        kind: "error",
        message:
          "The X community must be its id or its x.com/i/communities link.",
      };
    }
    if (isManagedPublishPlatform(post.platform)) {
      if (options.displayedUpdatedAt !== post.updated_at) {
        return {
          kind: "error",
          message: "The post changed. Reload and review it before scheduling.",
        };
      }
      const validated = await validateManagedPublish({
        post,
        platform: post.platform,
        value: options.publishOptions,
      });
      if (validated.kind === "error") return validated;
      managedSettings = validated.settings;
    } else {
      const setupError = await getSetupError(post.platform);
      if (setupError !== undefined)
        return { kind: "error", message: setupError };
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
      const prepared = preparedPublish.prepared;

      const oversized =
        post.platform === "bluesky"
          ? await findOversizedBlueskyImage({
              media: prepared.media,
              getAssetStorage: getCcOwnerStorage,
            })
          : undefined;
      if (oversized !== undefined) return { kind: "error", message: oversized };
    }
  }
  const updated = await sql`
    update command_center.posts
    set auto_publish = ${options.isOn}, publish_error = null,
        publish_claimed_at = null, updated_at = now()
        ${managedSettings === undefined ? sql`` : sql`, publish_options = ${sql.json(managedSettings)}::jsonb`}
    where id = ${options.postId}
      and status in ('draft', 'scheduled')
      and platform_post_id is null
      and publish_request_started_at is null
      ${managedSettings === undefined ? sql`` : sql`and updated_at = ${post.updated_at}::text::timestamptz`}
      and publish_claimed_at is not distinct from ${post.publish_claimed_at}::text::timestamptz
      and (publish_claimed_at is null or publish_error is not null)
    returning id
  `;
  if (updated.length === 0) {
    return {
      kind: "error",
      message: "The post changed while saving. Reload and try again.",
    };
  }
  if (!options.isOn) {
    await sql`
      update command_center.reminders
      set sent_at = null, done_at = null
      where post_id = ${options.postId}
        and kind = 'post'
        and telegram_message_id is null
    `;
  }
  revalidatePath("/cc", "layout");
  return { kind: "ok" };
}
