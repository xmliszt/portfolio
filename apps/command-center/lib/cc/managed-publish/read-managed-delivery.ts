import { isJsonObject } from "@/lib/cc/is-json-object";

import type { ManagedPublishPlatform } from "./platforms";

const LIVE_HOSTS = {
  instagram: ["instagram.com"],
  linkedin: ["linkedin.com"],
  tiktok: ["tiktok.com"],
  youtube: ["youtube.com", "youtu.be"],
};

function liveUrl(platform: ManagedPublishPlatform, value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.username === "" &&
      url.password === "" &&
      LIVE_HOSTS[platform].some(
        (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
      )
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

type Delivery =
  | { kind: "pending" }
  | {
      kind: "published";
      platformPostId: string | undefined;
      url: string | undefined;
    }
  | { kind: "failed"; message: string; uncertain: boolean };

export function readManagedDelivery(options: {
  platform: ManagedPublishPlatform;
  accountId: string;
  data: unknown;
}): Delivery {
  const data = options.data;
  if (!isJsonObject(data)) return { kind: "pending" };
  const results = Array.isArray(data.results) ? data.results : [];
  const destination = results.find(
    (row) =>
      isJsonObject(row) &&
      row.platform === options.platform &&
      row.social_account_id === options.accountId
  );
  const result = isJsonObject(destination) ? destination : undefined;
  const id = result?.external_id;
  const url = liveUrl(options.platform, result?.url);
  const platformPostId = typeof id === "string" && id.trim() !== "" ? id : url;
  if (result?.status === "published") {
    return { kind: "published", platformPostId, url };
  }
  if (
    data.status === "cancelled" ||
    result?.status === "failed" ||
    result?.status === "cancelled"
  ) {
    if (
      data.status !== "cancelled" &&
      isJsonObject(result?.retry_policy) &&
      result.retry_policy.will_retry === true
    ) {
      return { kind: "pending" };
    }
    const code = result?.error_code ?? result?.errorCode;
    const issue =
      typeof code === "string" && /^[\w-]{1,80}$/.test(code)
        ? ` (${code})`
        : "";
    return {
      kind: "failed",
      message: `UniPost reported that publishing failed${issue}. Check the post in UniPost.`,
      uncertain:
        platformPostId !== undefined ||
        result?.failure_stage === "status_check" ||
        result?.failure_stage === "worker_status_check",
    };
  }
  return { kind: "pending" };
}
