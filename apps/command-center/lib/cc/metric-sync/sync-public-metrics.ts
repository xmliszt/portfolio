import "server-only";

import groupBy from "lodash/groupBy.js";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { saveMetricEntry } from "@/lib/cc/data/save-metric-entry";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import {
  METRIC_SYNC_PLATFORM_IDS,
  type MetricSyncPlatformId,
} from "@/lib/cc/metric-sync-platforms";
import { pickSyncCheckpoint } from "@/lib/cc/pick-sync-checkpoint";
import type { MetricCheckpoint } from "@/lib/cc/stats-types";

import { fetchPostMetrics } from "./fetch-post-metrics";

const SYNC_WINDOW_MS = 31 * 24 * 60 * 60_000;
const CHECKPOINTS: readonly MetricCheckpoint[] = ["1h", "24h", "7d", "extra"];
const PUBLIC_PLATFORM_IDS = METRIC_SYNC_PLATFORM_IDS.filter(
  (id): id is Exclude<MetricSyncPlatformId, "threads"> => id !== "threads"
);

/** Save one `post_metrics` row from the public counts of each posted campaign post on a `METRIC_SYNC_PLATFORM_IDS` platform other than Threads that is due a checkpoint, one post at a time per platform; return the saved checkpoints and the posts whose counts could not be read or saved, with why. */
export async function syncPublicMetrics(options: { now: Date }) {
  const sql = getCcDatabase();
  const posts = await sql<
    (Pick<
      CcRow<"posts">,
      "id" | "platform" | "url" | "platform_post_id" | "posted_at"
    > & {
      post_metrics: Pick<CcRow<"post_metrics">, "checkpoint" | "captured_at">[];
    })[]
  >`
    select id, platform, url, platform_post_id, posted_at, coalesce((
      select jsonb_agg(jsonb_build_object('checkpoint', checkpoint, 'captured_at', captured_at))
      from command_center.post_metrics
      where post_id = posts.id
    ), '[]'::jsonb) post_metrics
    from command_center.posts
    where platform = any(${sql.array([...PUBLIC_PLATFORM_IDS])}::text[])
      and campaign_id is not null
      and kind in ('post', 'repost')
      and repost_as <> 'repost'
      and status = 'posted'
      and posted_at > ${new Date(options.now.getTime() - SYNC_WINDOW_MS).toISOString()}
      and (url is not null or platform_post_id is not null)
  `;

  async function syncPost(post: (typeof posts)[number]) {
    const platformId = PUBLIC_PLATFORM_IDS.find((id) => id === post.platform);
    if (platformId === undefined || post.posted_at === null) return [];
    const checkpoint = pickSyncCheckpoint({
      postedAt: new Date(post.posted_at),
      now: options.now,
      existing: post.post_metrics.flatMap((metric) => {
        const known = CHECKPOINTS.find((value) => value === metric.checkpoint);
        return known === undefined
          ? []
          : [{ checkpoint: known, capturedAt: new Date(metric.captured_at) }];
      }),
    });
    if (checkpoint === undefined) return [];
    const fetched = await fetchPostMetrics({ platformId, post });
    if (fetched.kind === "error") {
      return [
        {
          kind: "failed",
          postId: post.id,
          platformId,
          message: fetched.message,
        },
      ] as const;
    }
    if (Object.values(fetched.values).every((value) => value === undefined)) {
      return [
        { kind: "failed", postId: post.id, platformId, message: "no counts" },
      ] as const;
    }
    try {
      await saveMetricEntry({
        postId: post.id,
        checkpoint,
        values: fetched.values,
        source: "sync",
      });
    } catch (saveError) {
      const message =
        saveError instanceof Error ? saveError.message : String(saveError);
      return [
        { kind: "failed", postId: post.id, platformId, message },
      ] as const;
    }
    return [
      { kind: "saved", postId: post.id, platformId, checkpoint },
    ] as const;
  }

  const results = await Promise.all(
    Object.values(groupBy(posts, (post) => post.platform)).map(
      async (platformPosts) => {
        const platformResults = [];
        for (const post of platformPosts) {
          platformResults.push(...(await syncPost(post)));
        }
        return platformResults;
      }
    )
  );
  const outcomes = results.flat();
  const failed = outcomes.flatMap((outcome) =>
    outcome.kind === "failed" ? [outcome] : []
  );
  for (const failure of failed) {
    console.warn(
      `[cc/metric-sync] ${failure.platformId} post ${failure.postId}: ${failure.message}`
    );
  }
  return {
    saved: outcomes.flatMap((outcome) =>
      outcome.kind === "saved" ? [outcome] : []
    ),
    failed,
  };
}
