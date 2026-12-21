import { isJsonObject } from "@/lib/cc/is-json-object";

function readXiaohongshuNoteUrl(value: unknown) {
  if (typeof value !== "string" || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === "https:" &&
    (url.hostname === "www.xiaohongshu.com" ||
      url.hostname === "xiaohongshu.com") &&
    !url.username &&
    !url.password &&
    !url.port &&
    /^\/(?:explore|discovery\/item)\/[\da-f]{24}\/?$/i.test(url.pathname)
    ? url.href
    : null;
}

export function readFreepostDelivery(options: {
  data: unknown;
  deliveryId: string;
  accountId: string;
  postId: string;
}) {
  const data = options.data;
  if (
    !isJsonObject(data) ||
    data.id !== options.deliveryId ||
    data.postId !== options.postId ||
    data.socialAccountId !== options.accountId ||
    data.platform !== "xiaohongshu"
  )
    return { kind: "unverified" } as const;

  if (data.status === "CANCELLED")
    return {
      kind: "ended",
      message: "Freepost confirmed cancellation.",
    } as const;
  if (!isJsonObject(data.outcome)) return { kind: "unverified" } as const;

  if (data.status === "SUCCEEDED" && data.outcome.status === "succeeded") {
    const url =
      readXiaohongshuNoteUrl(data.outcome.externalUrl) ??
      readXiaohongshuNoteUrl(data.externalUrl);
    const externalId = data.outcome.externalId ?? data.externalId;
    const warnings = Array.isArray(data.outcome.warnings)
      ? data.outcome.warnings
      : [];
    const coverWarning = warnings.some(
      (warning) => isJsonObject(warning) && warning.code === "COVER_NOT_APPLIED"
    );
    const message = coverWarning
      ? "Published. Freepost could not apply the selected cover."
      : "Published via Freepost.";
    return {
      kind: "published",
      url,
      platformPostId:
        typeof externalId === "string" && externalId.trim() ? externalId : null,
      message:
        url === null
          ? `${message} No verified Xiaohongshu link was available.`
          : message,
    } as const;
  }
  if (data.status === "DEAD_LETTER" && data.outcome.status === "failed") {
    const code = data.outcome.code;
    return {
      kind: "ended",
      message:
        typeof code === "string" && /^[a-z0-9_-]{1,80}$/i.test(code)
          ? `Freepost failed to deliver this post (${code}). Check Freepost before trying again.`
          : "Freepost failed to deliver this post. Check Freepost before trying again.",
      retryable: data.outcome.retryable === true,
      retryAfterS:
        typeof data.outcome.retryAfter === "number" &&
        data.outcome.retryAfter > 0
          ? data.outcome.retryAfter
          : 0,
    } as const;
  }
  if (
    data.outcome.status === "unknown" ||
    data.status === "RECONCILIATION_REQUIRED"
  ) {
    return { kind: "unknown" } as const;
  }
  return { kind: "pending" } as const;
}
