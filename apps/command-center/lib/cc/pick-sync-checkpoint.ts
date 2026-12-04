import { formatSgt } from "./format-sgt";
import type { MetricCheckpoint } from "./stats-types";

const HOUR_MS = 3_600_000;
const LAST_EXTRA_HOURS = 30 * 24;

/** Return the checkpoint a synced metric row for a post posted at `postedAt` is due for at `now` — '1h' from 1 to 3 h, '24h' from 24 to 48 h, '7d' from 7 to 8 days, 'extra' otherwise up to 30 days — or `undefined` under 1 h, past 30 days, or when `existing` already has that checkpoint ('extra': already on `now`'s SGT day). */
export function pickSyncCheckpoint(options: {
  postedAt: Date;
  now: Date;
  existing: readonly { checkpoint: MetricCheckpoint; capturedAt: Date }[];
}): MetricCheckpoint | undefined {
  const ageHours =
    (options.now.getTime() - options.postedAt.getTime()) / HOUR_MS;
  if (ageHours < 1 || ageHours > LAST_EXTRA_HOURS) return undefined;
  function hasCheckpoint(checkpoint: MetricCheckpoint) {
    return options.existing.some((row) => row.checkpoint === checkpoint);
  }
  if (ageHours < 3) {
    return hasCheckpoint("1h") ? undefined : "1h";
  }
  if (ageHours >= 24 && ageHours <= 48) {
    return hasCheckpoint("24h") ? undefined : "24h";
  }
  if (ageHours >= 7 * 24 && ageHours <= 8 * 24) {
    return hasCheckpoint("7d") ? undefined : "7d";
  }
  const today = formatSgt({ date: options.now, pattern: "yyyy-MM-dd" });
  const hasExtraToday = options.existing.some(
    (row) =>
      row.checkpoint === "extra" &&
      formatSgt({ date: row.capturedAt, pattern: "yyyy-MM-dd" }) === today
  );
  return hasExtraToday ? undefined : "extra";
}
