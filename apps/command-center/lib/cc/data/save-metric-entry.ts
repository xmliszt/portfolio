import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { getPlatformMedian } from "@/lib/cc/get-platform-median";
import { isPlatformId } from "@/lib/cc/is-platform-id";
import { METRIC_FIELDS, type MetricField } from "@/lib/cc/platforms";

import { toStatRows } from "./to-stat-rows";

type Checkpoint = "1h" | "24h" | "7d" | "extra";

/** Insert one metric row for a post, close its log reminder for `checkpoint`, and return how its views compare with the campaign's median on that platform. */
export async function saveMetricEntry(options: {
  postId: string;
  checkpoint: Checkpoint;
  values: { [field in MetricField]?: number | undefined };
  source: "manual" | "sync";
}) {
  const sql = getCcDatabase();
  const now = new Date().toISOString();
  const values = Object.fromEntries(
    METRIC_FIELDS.flatMap((field) => {
      const value = options.values[field];
      return value === undefined ? [] : [[field, value]];
    })
  );
  const metric = requireCcRow(
    await sql<CcRow<"post_metrics">[]>`
    insert into command_center.post_metrics ${sql({
      post_id: options.postId,
      checkpoint: options.checkpoint,
      captured_at: now,
      source: options.source,
      ...values,
    })}
    returning *
  `
  );

  await sql`
    update command_center.reminders
    set done_at = ${now}
    where post_id = ${options.postId}
      and kind = 'log'
      and checkpoint = ${options.checkpoint}
      and done_at is null
  `;

  const post = requireCcRow(
    await sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where id = ${options.postId}
  `
  );
  const views = options.values.views;
  if (
    !isPlatformId(post.platform) ||
    views === undefined ||
    post.campaign_id === null
  ) {
    return { metric, ratio: undefined, platformId: undefined };
  }

  const campaignPosts = await sql<
    (CcRow<"posts"> & { post_metrics: CcRow<"post_metrics">[] })[]
  >`
    select *, coalesce((
      select jsonb_agg(post_metrics)
      from command_center.post_metrics
      where post_id = posts.id
    ), '[]'::jsonb) post_metrics
    from command_center.posts
    where campaign_id = ${post.campaign_id}
      and platform = ${post.platform}
  `;
  const rows = toStatRows({
    posts: campaignPosts,
    metrics: campaignPosts.flatMap((campaignPost) => campaignPost.post_metrics),
  });
  const median = getPlatformMedian({
    posts: rows.posts,
    metrics: rows.metrics,
    platformId: post.platform,
  });
  const ratio =
    median === undefined || median === 0 ? undefined : views / median;
  return { metric, ratio, platformId: post.platform };
}
