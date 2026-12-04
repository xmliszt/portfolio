import "server-only";

import keyBy from "lodash/keyBy.js";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { saveMetricEntry } from "@/lib/cc/data/save-metric-entry";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { matchThreadsPosts } from "@/lib/cc/match-threads-posts";
import { pickSyncCheckpoint } from "@/lib/cc/pick-sync-checkpoint";
import type { MetricCheckpoint } from "@/lib/cc/stats-types";
import { toThreadsMetricValues } from "@/lib/cc/to-threads-metric-values";

import { fetchThreadsInsights } from "./fetch-threads-insights";
import { listMyThreads } from "./list-my-threads";
import { refreshThreadsToken } from "./refresh-threads-token";

const DAY_MS = 86_400_000;
const CHECKPOINTS: readonly MetricCheckpoint[] = ["1h", "24h", "7d", "extra"];

/** Refresh the stored Threads token when under 10 days are left, then save one `post_metrics` row from Threads insights for each posted campaign Threads post with a stored media id or a link to one of the account's recent threads and is due a checkpoint; return the saved checkpoints, and why nothing ran when it could not. A token Threads rejects gets `expires_at` set to `now`. */
export async function syncThreadsMetrics(options: { now: Date }) {
  const sql = getCcDatabase();
  const integration = getOptionalCcRow(
    await sql<CcRow<"integrations">[]>`
    select *
    from command_center.integrations
    where provider = 'threads'
  `
  );
  if (integration === null) return { saved: [], skipped: "not connected" };

  async function markTokenExpired() {
    await sql`
      update command_center.integrations
      set expires_at = ${options.now.toISOString()}
      where provider = 'threads'
    `;
  }

  async function getAccessToken(row: NonNullable<typeof integration>) {
    const expiresAt =
      row.expires_at === null ? undefined : new Date(row.expires_at);
    const isExpiring =
      expiresAt !== undefined &&
      expiresAt.getTime() - options.now.getTime() < 10 * DAY_MS;
    const isOldEnough =
      options.now.getTime() - new Date(row.updated_at).getTime() >= DAY_MS;
    if (!isExpiring || !isOldEnough) return row.access_token;
    const refreshed = await refreshThreadsToken({
      accessToken: row.access_token,
      now: options.now,
    });
    if (refreshed.kind === "error") {
      console.warn(`[cc/threads] token refresh failed: ${refreshed.message}`);
      return row.access_token;
    }
    await sql`
      update command_center.integrations
      set access_token = ${refreshed.data.accessToken}, expires_at = ${refreshed.data.expiresAt.toISOString()}, updated_at = ${options.now.toISOString()}
      where provider = 'threads'
    `;
    return refreshed.data.accessToken;
  }
  const accessToken = await getAccessToken(integration);

  const threads = await listMyThreads({ accessToken, limit: 50 });
  if (threads.kind === "error") {
    console.warn(`[cc/threads] listing threads failed: ${threads.message}`);
    if (threads.reason === "token") await markTokenExpired();
    return { saved: [], skipped: `threads list failed (${threads.reason})` };
  }

  const posts = await sql<
    (Pick<CcRow<"posts">, "id" | "url" | "platform_post_id" | "posted_at"> & {
      post_metrics: Pick<CcRow<"post_metrics">, "checkpoint" | "captured_at">[];
    })[]
  >`
    select id, url, platform_post_id, posted_at, coalesce((
      select jsonb_agg(jsonb_build_object('checkpoint', checkpoint, 'captured_at', captured_at))
      from command_center.post_metrics
      where post_id = posts.id
    ), '[]'::jsonb) post_metrics
    from command_center.posts
    where platform = 'threads'
      and campaign_id is not null
      and kind in ('post', 'repost')
      and repost_as <> 'repost'
      and status = 'posted'
      and (url is not null or platform_post_id is not null)
  `;
  const postsById = keyBy(posts, (post) => post.id);

  const matches = matchThreadsPosts({
    threads: threads.data.data.map((thread) => ({
      id: thread.id,
      permalink: thread.permalink,
    })),
    posts,
  });
  const results = await Promise.all(
    matches.map(async (match) => {
      const postedAt = postsById[match.postId]?.posted_at;
      if (postedAt === null || postedAt === undefined) return [];
      const checkpoint = pickSyncCheckpoint({
        postedAt: new Date(postedAt),
        now: options.now,
        existing: (postsById[match.postId]?.post_metrics ?? []).flatMap(
          (metric) => {
            const known = CHECKPOINTS.find(
              (value) => value === metric.checkpoint
            );
            return known === undefined
              ? []
              : [
                  {
                    checkpoint: known,
                    capturedAt: new Date(metric.captured_at),
                  },
                ];
          }
        ),
      });
      if (checkpoint === undefined) return [];
      const insights = await fetchThreadsInsights({
        accessToken,
        mediaId: match.mediaId,
      });
      if (insights.kind === "error") {
        console.warn(
          `[cc/threads] insights for ${match.mediaId} failed: ${insights.message}`
        );
        return [];
      }
      const values = toThreadsMetricValues(insights.data.data);
      if (Object.values(values).every((value) => value === undefined)) {
        return [];
      }
      try {
        await saveMetricEntry({
          postId: match.postId,
          checkpoint,
          values,
          source: "sync",
        });
      } catch (saveError) {
        console.warn(
          `[cc/threads] saving ${checkpoint} for post ${match.postId} failed: ${saveError instanceof Error ? saveError.message : String(saveError)}`
        );
        return [];
      }
      return [{ postId: match.postId, checkpoint }];
    })
  );
  return { saved: results.flat(), skipped: undefined };
}
