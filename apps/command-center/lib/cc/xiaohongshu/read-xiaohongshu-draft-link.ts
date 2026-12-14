import { isJsonObject } from "@/lib/cc/is-json-object";

import { readXiaohongshuPhoneLink } from "./read-xiaohongshu-phone-link";

export function readXiaohongshuDraftLink(options: {
  value: unknown;
  revision: string;
  nowMs: number;
}) {
  const { value, revision, nowMs } = options;
  if (
    !isJsonObject(value) ||
    value.revision !== revision ||
    typeof value.expiresAt !== "number" ||
    !Number.isFinite(value.expiresAt) ||
    value.expiresAt <= nowMs
  )
    return undefined;
  const link = readXiaohongshuPhoneLink(value);
  return link === undefined
    ? undefined
    : ({ kind: "ok", ...link, expiresAt: value.expiresAt } as const);
}
