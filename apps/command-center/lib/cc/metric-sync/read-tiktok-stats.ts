import { isJsonObject } from "@/lib/cc/is-json-object";
import type { MetricValues } from "@/lib/cc/metric-values";
import { parseMetricCount } from "@/lib/cc/parse-metric-count";

function readPath(options: { value: unknown; path: readonly string[] }) {
  return options.path.reduce<unknown>(
    (current, key) => (isJsonObject(current) ? current[key] : undefined),
    options.value
  );
}

function readCount(value: unknown) {
  if (typeof value === "number") return value;
  return typeof value === "string" ? parseMetricCount(value) : undefined;
}

/** Return the views, likes, comments, shares and saves of video `videoId` from a TikTok video page's `__UNIVERSAL_DATA_FOR_REHYDRATION__` JSON, or `undefined` when the page does not hold that video. */
export function readTiktokStats(options: { html: string; videoId: string }) {
  const script =
    /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
      .exec(options.html)
      ?.at(1);
  if (script === undefined) return undefined;
  const data: unknown = (() => {
    try {
      return JSON.parse(script);
    } catch {
      return undefined;
    }
  })();
  const item = readPath({
    value: data,
    path: [
      "__DEFAULT_SCOPE__",
      "webapp.video-detail",
      "itemInfo",
      "itemStruct",
    ],
  });
  if (readPath({ value: item, path: ["id"] }) !== options.videoId) {
    return undefined;
  }
  const stats = readPath({ value: item, path: ["statsV2"] });
  if (!isJsonObject(stats)) return undefined;
  return {
    views: readCount(stats.playCount),
    likes: readCount(stats.diggCount),
    comments: readCount(stats.commentCount),
    shares: readCount(stats.shareCount),
    saves: readCount(stats.collectCount),
  } satisfies MetricValues;
}
