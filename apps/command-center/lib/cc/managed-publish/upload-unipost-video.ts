import "server-only";

import { setTimeout } from "node:timers/promises";

import { isJsonObject } from "@/lib/cc/is-json-object";

import { requestUniPost } from "./request-unipost";

const TRANSFER_TIMEOUT_MS = 90_000;
const STATUS_INTERVAL_MS = 1_000;
const STATUS_ATTEMPTS = 5;

export async function uploadUniPostVideo(options: {
  sourceUrl: string;
  mimeType: string;
  filename: string;
}) {
  const reserved = await requestUniPost({
    path: "/media",
    body: { filename: options.filename, content_type: options.mimeType },
  });
  if (reserved.kind === "error") return reserved;
  const data = reserved.data;
  const mediaId = isJsonObject(data) ? (data.media_id ?? data.id) : undefined;
  if (
    !isJsonObject(data) ||
    typeof mediaId !== "string" ||
    typeof data.upload_url !== "string"
  ) {
    return {
      kind: "error",
      message: "UniPost did not return a media upload URL.",
    } as const;
  }
  try {
    const uploadUrl = new URL(data.upload_url);
    if (
      uploadUrl.protocol !== "https:" ||
      uploadUrl.username ||
      uploadUrl.password
    ) {
      return {
        kind: "error",
        message: "UniPost returned an invalid upload URL.",
      } as const;
    }
    const signal = AbortSignal.timeout(TRANSFER_TIMEOUT_MS);
    const source = await fetch(options.sourceUrl, {
      cache: "no-store",
      redirect: "error",
      signal,
      headers: { "Accept-Encoding": "identity" },
    });
    if (!source.ok || source.body === null) {
      return {
        kind: "error",
        message: "CC could not download the attached video.",
      } as const;
    }
    const length = source.headers.get("content-length");
    const request = {
      method: "PUT",
      redirect: "error",
      headers: {
        "Content-Type": options.mimeType,
        ...(length === null ? {} : { "Content-Length": length }),
      },
      body: source.body,
      duplex: "half",
      signal,
    } satisfies RequestInit & { duplex: "half" };
    const response = await fetch(uploadUrl, request);
    if (!response.ok) {
      return {
        kind: "error",
        message: `UniPost’s media upload returned HTTP ${response.status}.`,
      } as const;
    }
  } catch {
    return {
      kind: "error",
      message: "CC could not transfer the video to UniPost.",
    } as const;
  }
  for (let attempt = 0; attempt < STATUS_ATTEMPTS; attempt += 1) {
    const status = await requestUniPost({
      path: `/media/${encodeURIComponent(mediaId)}`,
    });
    if (
      status.kind === "ok" &&
      isJsonObject(status.data) &&
      (status.data.status === "uploaded" || status.data.status === "attached")
    ) {
      return { kind: "ok", id: mediaId } as const;
    }
    if (status.kind === "error") return status;
    await setTimeout(STATUS_INTERVAL_MS);
  }
  return {
    kind: "error",
    message: "UniPost did not confirm the video upload. Try again.",
  } as const;
}
