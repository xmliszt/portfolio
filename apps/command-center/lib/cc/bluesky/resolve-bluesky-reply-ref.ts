import "server-only";

import type { BlueskyReplyRef } from "./bluesky-reply-ref";
import { callBlueskyApi } from "./call-bluesky-api";
import { toBlueskyPostUri } from "./to-bluesky-post-uri";

const ENTRYWAY = "https://bsky.social";

type RecordView = {
  uri: string;
  cid: string;
  value?: { reply?: { root?: { uri?: string; cid?: string } } };
};

/** Return the reply references for answering the Bluesky post stored as `uri` or linked by `url`: the post itself as parent and its thread's top post as root; or why it could not be found. */
export async function resolveBlueskyReplyRef(options: {
  uri: string | null;
  url: string | null;
}): Promise<
  { kind: "ok"; ref: BlueskyReplyRef } | { kind: "error"; message: string }
> {
  const uri = await toBlueskyPostUri(options);
  if (uri === undefined) {
    return {
      kind: "error",
      message: "CC could not find that Bluesky post. Paste its live link.",
    };
  }
  const [, , did, collection, recordKey] = uri.split("/");
  const url = new URL("/xrpc/com.atproto.repo.getRecord", ENTRYWAY);
  url.searchParams.set("repo", did);
  url.searchParams.set("collection", collection);
  url.searchParams.set("rkey", recordKey);
  const found = await callBlueskyApi<RecordView>({ url, method: "GET" });
  if (found.kind === "error") {
    return {
      kind: "error",
      message: `Bluesky did not return that post: ${found.message}`,
    };
  }
  const post = {
    uri: found.data.uri,
    cid: found.data.cid,
    record: found.data.value,
  };
  const parent = { uri: post.uri, cid: post.cid };
  const root = post.record?.reply?.root;
  return {
    kind: "ok",
    ref: {
      parent,
      root:
        root?.uri === undefined || root.cid === undefined
          ? parent
          : { uri: root.uri, cid: root.cid },
    },
  };
}
