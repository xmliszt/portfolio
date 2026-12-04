export const METRIC_SYNC_PLATFORM_IDS = [
  "threads",
  "x",
  "bluesky",
  "tiktok",
  "instagram",
  "xiaohongshu",
  "youtube",
  "linkedin",
] as const;

export type MetricSyncPlatformId = (typeof METRIC_SYNC_PLATFORM_IDS)[number];

/** Time after a log reminder's `fire_at` during which it is held back for the metrics sync. */
export const METRIC_SYNC_GRACE_MS = 3 * 60 * 60_000;
