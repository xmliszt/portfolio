import "server-only";

import { callBlueskyApi } from "./call-bluesky-api";
import { parseBlueskyPostUrl } from "./parse-bluesky-post-url";

const PUBLIC_API = "https://public.api.bsky.app";

/** Return the `at://` URI of a Bluesky post from `uri` when it is one, else from the `bsky.app` link in `url`, resolving a handle to its DID; `undefined` when neither leads to a post. */
export async function toBlueskyPostUri(options: {
  uri: string | null;
  url: string | null;
}) {
  if (options.uri?.startsWith("at://")) return options.uri;
  const parsed =
    options.url === null ? undefined : parseBlueskyPostUrl(options.url);
  if (parsed === undefined) return undefined;
  if (parsed.actor.startsWith("did:")) {
    return `at://${parsed.actor}/app.bsky.feed.post/${parsed.recordKey}`;
  }
  const url = new URL("/xrpc/com.atproto.identity.resolveHandle", PUBLIC_API);
  url.searchParams.set("handle", parsed.actor);
  const resolved = await callBlueskyApi<{ did: string }>({
    url,
    method: "GET",
  });
  return resolved.kind === "ok"
    ? `at://${resolved.data.did}/app.bsky.feed.post/${parsed.recordKey}`
    : undefined;
}
