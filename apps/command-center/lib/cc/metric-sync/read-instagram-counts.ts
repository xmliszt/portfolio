import type { MetricValues } from "@/lib/cc/metric-values";
import { parseMetricCount } from "@/lib/cc/parse-metric-count";

/** Return the likes and comments in an Instagram post page's `og:description` ("213K likes, 6,252 comments - …"), or `undefined` when the page has no such description. */
export function readInstagramCounts(html: string) {
  const description =
    /<meta[^>]+property="og:description"[^>]+content="([^"]*)"/
      .exec(html)
      ?.at(1);
  const match =
    description === undefined
      ? undefined
      : /^([\d.,]+[KMkm]?) likes?, ([\d.,]+[KMkm]?) comments?/.exec(
          description
        );
  if (match === null || match === undefined) return undefined;
  return {
    likes: parseMetricCount(match.at(1) ?? ""),
    comments: parseMetricCount(match.at(2) ?? ""),
  } satisfies MetricValues;
}
