import { isJsonObject } from "@/lib/cc/is-json-object";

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
    const externalUrl = data.outcome.externalUrl;
    const url =
      typeof externalUrl === "string" && URL.canParse(externalUrl)
        ? new URL(externalUrl)
        : null;
    const warnings = Array.isArray(data.outcome.warnings)
      ? data.outcome.warnings
      : [];
    const coverWarning = warnings.some(
      (warning) => isJsonObject(warning) && warning.code === "COVER_NOT_APPLIED"
    );
    return {
      kind: "published",
      url:
        url?.protocol === "https:" || url?.protocol === "http:"
          ? url.href
          : null,
      platformPostId:
        typeof data.outcome.externalId === "string"
          ? data.outcome.externalId
          : null,
      message: coverWarning
        ? "Published. Freepost could not apply the selected cover."
        : "Published via Freepost.",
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
