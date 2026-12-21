import "server-only";

import keyBy from "lodash/keyBy.js";
import uniq from "lodash/uniq.js";

import { NATIVE_AUTO_PUBLISH_PLATFORM_IDS } from "@/lib/cc/auto-publish-platforms";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { reconcileFreepostSchedules } from "@/lib/cc/freepost/reconcile-freepost-schedules";
import { getAutoPublishState } from "@/lib/cc/get-auto-publish-state";
import { isNativeAutoPublishPlatform } from "@/lib/cc/is-native-auto-publish-platform";
import { MANAGED_PUBLISH_PLATFORMS } from "@/lib/cc/managed-publish/platforms";
import { getCcWorkerStorage } from "@/lib/cc/supabase/get-cc-worker-storage";

import { markPostLive } from "./mark-post-live";
import { notifyPublishOutcome } from "./notify-publish-outcome";
import { publishClaimedPost } from "./publish-claimed-post";
import { reconcileManagedPublishes } from "./reconcile-managed-publishes";

const MINUTE_MS = 60_000;
const PENDING_LIMIT = 50;
const STUCK_AFTER_MS = 10 * MINUTE_MS;

/** Finish posts claimed over 10 minutes ago that the platform already took (`platform_post_id` set) by marking them live, fail the other claimed posts that never finished and the auto-posts `getAutoPublishState` calls missed, then claim the earliest due auto-post by stamping `publish_claimed_at` and publish it; return how many went live and how many failed. */
export async function publishDuePosts(options: { now: Date }) {
  const sql = getCcDatabase();
  const reconciled = await reconcileManagedPublishes(options);
  const freepost = await reconcileFreepostSchedules(options).catch(() => ({
    published: 0,
    failed: 1,
  }));
  const nowIso = options.now.toISOString();
  const stuckBefore = new Date(
    options.now.getTime() - STUCK_AFTER_MS
  ).toISOString();
  const livePosts = await sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where status in ('draft', 'scheduled')
      and publish_error is null
      and platform_post_id is not null
      and publish_claimed_at < ${stuckBefore}
  `;
  await Promise.all(
    livePosts.map(async (post) => {
      await markPostLive({
        postId: post.id,
        url: post.url ?? undefined,
        platformPostId: post.platform_post_id ?? undefined,
      });
      await notifyPublishOutcome({
        post,
        now: options.now,
        outcome: { kind: "posted", url: post.url ?? undefined },
      });
    })
  );

  const stuck = await sql<CcRow<"posts">[]>`
    update command_center.posts
    set publish_error = ${"The auto-post stopped part way, so it may or may not be live. Check the platform before you post again."}
    where status in ('draft', 'scheduled')
      and publish_error is null
      and platform_post_id is null
      and publish_provider_post_id is null
      and publish_claimed_at < ${stuckBefore}
    returning *
  `;

  const pending = (
    await Promise.all(
      [NATIVE_AUTO_PUBLISH_PLATFORM_IDS, MANAGED_PUBLISH_PLATFORMS].map(
        (platforms) => sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where auto_publish = ${true}
      and status = 'scheduled'
      and platform = any(${sql.textArray(platforms)}::text[])
      and publish_error is null
      and publish_claimed_at is null
    order by scheduled_at asc, created_at asc, id asc
    limit ${PENDING_LIMIT}
  `
      )
    )
  ).flat();
  const parentIds = uniq(
    pending.flatMap((post) =>
      post.parent_post_id === null ? [] : [post.parent_post_id]
    )
  );
  const parents =
    parentIds.length === 0
      ? []
      : await sql<
          Pick<
            CcRow<"posts">,
            | "id"
            | "kind"
            | "status"
            | "scheduled_at"
            | "posted_at"
            | "auto_publish"
            | "publish_error"
          >[]
        >`
    select id, kind, status, scheduled_at, posted_at, auto_publish, publish_error
    from command_center.posts
    where id = any(${sql.textArray(parentIds)}::uuid[])
  `;
  const parentsById = keyBy(parents, (parent) => parent.id);
  const states = pending.map((candidate) => ({
    candidate,
    state: getAutoPublishState({
      candidate,
      parent:
        candidate.parent_post_id === null
          ? undefined
          : parentsById[candidate.parent_post_id],
      now: options.now,
    }),
  }));

  const missed = await Promise.all(
    states.flatMap(({ candidate, state }) =>
      state.kind === "missed"
        ? [
            (async () => {
              const data = getOptionalCcRow(
                await sql<CcRow<"posts">[]>`
                update command_center.posts
                set publish_claimed_at = ${nowIso}, publish_error = ${state.reason}
                where id = ${candidate.id}
                  and auto_publish = true
                  and status = 'scheduled'
                  and updated_at = ${candidate.updated_at}::text::timestamptz
                  and scheduled_at is not distinct from ${candidate.scheduled_at}::text::timestamptz
                  and publish_claimed_at is null
                  and publish_error is null
                returning *
              `
              );
              return data;
            })(),
          ]
        : []
    )
  );
  const missedPosts = missed.flatMap((post) => (post === null ? [] : [post]));

  await Promise.all(
    [...stuck, ...missedPosts].map((post) =>
      notifyPublishOutcome({
        post,
        now: options.now,
        outcome: {
          kind: "failed",
          error: post.publish_error ?? "",
          uncertain: post.publish_request_started_at !== null,
        },
      })
    )
  );

  const failedEarly =
    reconciled.failed + freepost.failed + stuck.length + missedPosts.length;
  const finished = reconciled.published + freepost.published + livePosts.length;
  const candidates = [true, false].flatMap((native) => {
    const due = states.find(
      ({ state, candidate }) =>
        state.kind === "due" &&
        isNativeAutoPublishPlatform(candidate.platform) === native
    );
    return due === undefined ? [] : [due.candidate];
  });
  const results = await Promise.all(
    candidates.map(async (candidate) => {
      const claimed = getOptionalCcRow(
        await sql<CcRow<"posts">[]>`
    update command_center.posts
    set publish_claimed_at = ${nowIso}
    where id = ${candidate.id}
      and auto_publish = ${true}
      and status = 'scheduled'
      and updated_at = ${candidate.updated_at}::text::timestamptz
      and scheduled_at is not distinct from ${candidate.scheduled_at}::text::timestamptz
      and publish_claimed_at is null
      and publish_error is null
    returning *
  `
      );
      return claimed === null
        ? undefined
        : publishClaimedPost({
            post: claimed,
            now: options.now,
            getAssetStorage: getCcWorkerStorage,
          });
    })
  );
  return {
    published:
      finished + results.filter((result) => result?.kind === "ok").length,
    failed:
      failedEarly + results.filter((result) => result?.kind === "error").length,
  };
}
