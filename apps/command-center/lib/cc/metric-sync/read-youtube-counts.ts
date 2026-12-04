import type { MetricValues } from "@/lib/cc/metric-values";

/** Return the views and likes of video `videoId` from a YouTube watch page, or `undefined` when the page does not describe that video. */
export function readYoutubeCounts(options: { html: string; videoId: string }) {
  if (
    !options.html.includes(`"videoDetails":{"videoId":"${options.videoId}"`)
  ) {
    return undefined;
  }
  const views = /"viewCount":"(\d+)"/.exec(options.html)?.at(1);
  const likes = /"likeCount":"(\d+)"/.exec(options.html)?.at(1);
  if (views === undefined) return undefined;
  return {
    views: Number(views),
    likes: likes === undefined ? undefined : Number(likes),
  } satisfies MetricValues;
}
