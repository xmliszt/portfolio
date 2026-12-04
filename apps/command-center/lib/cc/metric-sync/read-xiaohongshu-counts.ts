import type { MetricValues } from "@/lib/cc/metric-values";
import { parseMetricCount } from "@/lib/cc/parse-metric-count";

function readField(options: { interactInfo: string; key: string }) {
  const value = new RegExp(`"${options.key}":"([^"]*)"`)
    .exec(options.interactInfo)
    ?.at(1);
  return value === undefined ? undefined : parseMetricCount(value);
}

/** Return the likes, saves, comments and shares in the `interactInfo` of a 小红书 note page, or `undefined` when the page has none, as when it is a login page. */
export function readXiaohongshuCounts(html: string) {
  const interactInfo = /"interactInfo":\{[^}]*\}/.exec(html)?.at(0);
  if (interactInfo === undefined) return undefined;
  return {
    likes: readField({ interactInfo, key: "likedCount" }),
    saves: readField({ interactInfo, key: "collectedCount" }),
    comments: readField({ interactInfo, key: "commentCount" }),
    shares: readField({ interactInfo, key: "shareCount" }),
  } satisfies MetricValues;
}
