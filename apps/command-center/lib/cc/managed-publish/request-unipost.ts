import "server-only";

import { isJsonObject } from "@/lib/cc/is-json-object";

import { getUniPostKey } from "./get-unipost-key";

const TIMEOUT_MS = 25_000;
const UNIPOST_API = "https://api.unipost.dev/v1";

export const UNIPOST_STATUS_TIMEOUT_MESSAGE =
  "UniPost has not confirmed this post after 24 hours. CC will keep checking.";

export async function requestUniPost(options: {
  path: string;
  body?: object;
  idempotencyKey?: string;
}): Promise<
  | { kind: "ok"; data: unknown }
  | { kind: "error"; message: string; uncertain: boolean }
> {
  const key = getUniPostKey();
  if (key === undefined) {
    return {
      kind: "error",
      message: `Set up UniPost in CC Settings first.`,
      uncertain: false,
    };
  }
  try {
    const response = await fetch(`${UNIPOST_API}${options.path}`, {
      method: options.body === undefined ? "GET" : "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        ...(options.body === undefined
          ? {}
          : { "Content-Type": "application/json" }),
        ...(options.idempotencyKey === undefined
          ? {}
          : { "Idempotency-Key": options.idempotencyKey }),
      },
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data: unknown = await response.json().catch(() => undefined);
    if (response.ok) {
      return {
        kind: "ok",
        data: isJsonObject(data) && "data" in data ? data.data : data,
      };
    }
    const error =
      isJsonObject(data) && isJsonObject(data.error) ? data.error : data;
    const code =
      isJsonObject(error) &&
      typeof error.code === "string" &&
      /^[a-z_0-9-]{1,80}$/i.test(error.code)
        ? ` (${error.code})`
        : "";
    const message =
      response.status === 401 || response.status === 403
        ? `UniPost denied access. Check its API key and account connection in Settings.`
        : `UniPost returned HTTP ${response.status}${code}.`;
    return {
      kind: "error",
      message,
      uncertain:
        response.status >= 500 ||
        response.status === 408 ||
        response.status === 409,
    };
  } catch {
    return {
      kind: "error",
      message: `CC lost touch with UniPost.`,
      uncertain: true,
    };
  }
}
