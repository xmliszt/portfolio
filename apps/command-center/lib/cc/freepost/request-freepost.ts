import "server-only";

import { isJsonObject } from "@/lib/cc/is-json-object";

type FreepostRequest = {
  path: string;
  method?: "POST" | "DELETE";
  body?: object | FormData;
  key?: string;
};

export async function requestFreepost(options: FreepostRequest) {
  const apiKey = process.env.CC_FREEPOST_API_KEY?.trim();
  if (!apiKey) {
    return {
      kind: "error",
      message: "Freepost is not configured.",
    } as const;
  }
  const body = options.body;
  const multipart = body instanceof FormData;
  try {
    const response = await fetch(`https://freepost.io/api/v1${options.path}`, {
      method: options.method ?? "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...(body && !multipart ? { "Content-Type": "application/json" } : {}),
        ...(options.key ? { "Idempotency-Key": options.key } : {}),
      },
      body: multipart
        ? body
        : body === undefined
          ? undefined
          : JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(multipart ? 45_000 : 12_000),
    });
    const data: unknown = await response.json().catch(() => undefined);
    if (response.ok && isJsonObject(data)) {
      return { kind: "ok", data: "data" in data ? data.data : data } as const;
    }
    const error =
      isJsonObject(data) && isJsonObject(data.error) ? data.error : undefined;
    const code =
      typeof error?.code === "string" && /^[A-Z0-9_-]{1,80}$/i.test(error.code)
        ? ` (${error.code})`
        : "";
    const retryAfter = response.headers.get("Retry-After");
    const message = response.ok
      ? "Freepost returned an unreadable response."
      : `Freepost returned HTTP ${response.status}${code}.`;
    return {
      kind: "error",
      message:
        retryAfter && /^\d{1,8}$/.test(retryAfter)
          ? `${message} Try again in ${retryAfter} seconds.`
          : message,
    } as const;
  } catch {
    return {
      kind: "error",
      message: "CC lost touch with Freepost.",
    } as const;
  }
}
