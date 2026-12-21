import { isJsonObject } from "@/lib/cc/is-json-object";

import { readXiaohongshuDraftLink } from "./read-xiaohongshu-draft-link";

const PREPARATION_TIMEOUT_MS = 60_000;

type Handoff =
  | NonNullable<ReturnType<typeof readXiaohongshuDraftLink>>
  | { kind: "attempt"; attempt: { preparationId: string; retryAt: number } }
  | { kind: "idle" };

export function readXiaohongshuHandoff(
  options: Parameters<typeof readXiaohongshuDraftLink>[0]
): Handoff {
  const { value } = options;
  if (isJsonObject(value) && typeof value.preparationId === "string") {
    return {
      kind: "attempt",
      attempt: {
        preparationId: value.preparationId,
        retryAt:
          typeof value.startedAt === "number" &&
          Number.isFinite(value.startedAt)
            ? value.startedAt + PREPARATION_TIMEOUT_MS
            : 0,
      },
    };
  }
  return readXiaohongshuDraftLink(options) ?? { kind: "idle" };
}
