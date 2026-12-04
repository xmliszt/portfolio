import "server-only";

import { callBlueskyApi } from "@/lib/cc/bluesky/call-bluesky-api";
import { toBlueskyPostUri } from "@/lib/cc/bluesky/to-bluesky-post-uri";
import { isJsonObject } from "@/lib/cc/is-json-object";
import type { MetricSyncPlatformId } from "@/lib/cc/metric-sync-platforms";
import type { MetricValues } from "@/lib/cc/metric-values";
import { resolveXPostId } from "@/lib/cc/x/resolve-x-post-id";

import { fetchPage } from "./fetch-page";
import { parseYoutubeVideoId } from "./parse-youtube-video-id";
import { readInstagramCounts } from "./read-instagram-counts";
import { readLinkedinCounts } from "./read-linkedin-counts";
import { readTiktokStats } from "./read-tiktok-stats";
import { readXiaohongshuCounts } from "./read-xiaohongshu-counts";
import { readYoutubeCounts } from "./read-youtube-counts";
import { toXSyndicationToken } from "./to-x-syndication-token";

const DESKTOP_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const PHONE_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const LINK_PREVIEW_AGENT = "facebookexternalhit/1.1";

type FetchMetricsResult =
  | { kind: "ok"; values: MetricValues }
  | { kind: "error"; message: string };

function readNumber(value: unknown) {
  return typeof value === "number" ? value : undefined;
}

async function readPage(options: {
  url: string;
  userAgent: string;
  postPath?: RegExp;
  read: (page: { html: string; url: string }) => MetricValues | undefined;
}): Promise<FetchMetricsResult> {
  const page = await fetchPage(options);
  if (page.kind === "error") return page;
  const isPostPage =
    options.postPath === undefined ||
    options.postPath.test(new URL(page.url).pathname);
  const values = isPostPage ? options.read(page) : undefined;
  return values === undefined
    ? {
        kind: "error",
        message: `no counts on ${new URL(page.url).host}${new URL(page.url).pathname}`,
      }
    : { kind: "ok", values };
}

/** Return the public counts of the post at `post.url` (or `post.platform_post_id` for X and Bluesky) on `platformId`, or why they could not be read; never throws. */
export async function fetchPostMetrics(options: {
  platformId: Exclude<MetricSyncPlatformId, "threads">;
  post: { url: string | null; platform_post_id: string | null };
}): Promise<FetchMetricsResult> {
  const url = options.post.url;
  switch (options.platformId) {
    case "x": {
      const postId = resolveXPostId(options.post);
      if (postId.kind === "error") return postId;
      const endpoint = new URL(
        "https://cdn.syndication.twimg.com/tweet-result"
      );
      endpoint.searchParams.set("id", postId.value);
      endpoint.searchParams.set("token", toXSyndicationToken(postId.value));
      return readPage({
        url: endpoint.toString(),
        userAgent: DESKTOP_AGENT,
        read: (page) => {
          const data: unknown = (() => {
            try {
              return JSON.parse(page.html);
            } catch {
              return undefined;
            }
          })();
          if (!isJsonObject(data) || data.id_str !== postId.value) {
            return undefined;
          }
          return {
            likes: readNumber(data.favorite_count),
            comments: readNumber(data.conversation_count),
          };
        },
      });
    }
    case "bluesky": {
      const uri = await toBlueskyPostUri({
        uri: options.post.platform_post_id,
        url,
      });
      if (uri === undefined) {
        return { kind: "error", message: "no Bluesky post link" };
      }
      const endpoint = new URL(
        "https://public.api.bsky.app/xrpc/app.bsky.feed.getPosts"
      );
      endpoint.searchParams.set("uris", uri);
      const found = await callBlueskyApi<{
        posts: {
          likeCount?: number;
          replyCount?: number;
          repostCount?: number;
          bookmarkCount?: number;
        }[];
      }>({ url: endpoint, method: "GET" });
      if (found.kind === "error") return found;
      const post = found.data.posts.at(0);
      if (post === undefined) {
        return { kind: "error", message: "Bluesky did not return the post" };
      }
      return {
        kind: "ok",
        values: {
          likes: post.likeCount,
          comments: post.replyCount,
          reposts: post.repostCount,
          saves: post.bookmarkCount,
        },
      };
    }
    case "tiktok": {
      if (url === null) return { kind: "error", message: "no post link" };
      return readPage({
        url,
        userAgent: DESKTOP_AGENT,
        read: (page) => {
          const videoId = /\/(?:video|photo)\/(\d+)/.exec(page.url)?.at(1);
          return videoId === undefined
            ? undefined
            : readTiktokStats({ html: page.html, videoId });
        },
      });
    }
    case "instagram": {
      if (url === null) return { kind: "error", message: "no post link" };
      return readPage({
        url,
        userAgent: LINK_PREVIEW_AGENT,
        postPath: /\/(?:p|reels?|tv)\/[\w-]+/,
        read: (page) => readInstagramCounts(page.html),
      });
    }
    case "xiaohongshu": {
      if (url === null) return { kind: "error", message: "no post link" };
      return readPage({
        url,
        userAgent: PHONE_AGENT,
        postPath: /\/(?:explore|discovery\/item)\/[0-9a-f]{24}/,
        read: (page) => readXiaohongshuCounts(page.html),
      });
    }
    case "youtube": {
      const videoId = url === null ? undefined : parseYoutubeVideoId(url);
      if (videoId === undefined) {
        return { kind: "error", message: "no YouTube video link" };
      }
      return readPage({
        url: `https://www.youtube.com/watch?v=${videoId}`,
        userAgent: DESKTOP_AGENT,
        read: (page) => readYoutubeCounts({ html: page.html, videoId }),
      });
    }
    case "linkedin": {
      if (url === null) return { kind: "error", message: "no post link" };
      return readPage({
        url,
        userAgent: DESKTOP_AGENT,
        postPath: /\/(?:posts|feed\/update)\//,
        read: (page) => readLinkedinCounts(page.html),
      });
    }
    default: {
      const unhandled: never = options.platformId;
      return { kind: "error", message: `no fetcher for ${unhandled}` };
    }
  }
}
