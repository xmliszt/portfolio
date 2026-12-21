import { isJsonObject } from "@/lib/cc/is-json-object";

type Attempt = {
  operationId: string;
  accountId: string;
  scheduledAt: string;
};

type DraftRequest = {
  content: string;
  title: string;
  mediaIds: string[];
  targetAccounts: string[];
  targetSettings?: { coverMediaId: string };
};

export type FreepostState = Attempt &
  (
    | { kind: "draft"; request: DraftRequest }
    | { kind: "ready"; postId: string; request: DraftRequest }
    | { kind: "submitting"; postId: string; request: DraftRequest }
    | {
        kind: "queued" | "unknown";
        postId: string;
        deliveryId: string;
        scheduleId: string | null;
      }
    | {
        kind: "ended";
        message: string;
        publication?: { postId: string; deliveryId: string };
        failedRevision?: string;
        retryAtMs?: number;
      }
  );

export function readFreepostState(value: unknown): FreepostState | undefined {
  if (
    !isJsonObject(value) ||
    value.provider !== "freepost" ||
    typeof value.operationId !== "string" ||
    typeof value.accountId !== "string" ||
    typeof value.scheduledAt !== "string"
  )
    return undefined;
  const attempt = {
    operationId: value.operationId,
    accountId: value.accountId,
    scheduledAt: value.scheduledAt,
  };
  if (value.kind === "ended" && typeof value.message === "string") {
    const publication = value.publication;
    return {
      ...attempt,
      kind: value.kind,
      message: value.message,
      publication:
        isJsonObject(publication) &&
        typeof publication.postId === "string" &&
        typeof publication.deliveryId === "string"
          ? { postId: publication.postId, deliveryId: publication.deliveryId }
          : undefined,
      failedRevision:
        typeof value.failedRevision === "string"
          ? value.failedRevision
          : undefined,
      retryAtMs:
        typeof value.retryAtMs === "number" ? value.retryAtMs : undefined,
    };
  }
  if (
    value.kind === "draft" ||
    value.kind === "ready" ||
    value.kind === "submitting"
  ) {
    const request = value.request;
    if (
      !isJsonObject(request) ||
      typeof request.content !== "string" ||
      typeof request.title !== "string" ||
      !Array.isArray(request.mediaIds) ||
      !request.mediaIds.every((id): id is string => typeof id === "string")
    )
      return undefined;
    const coverMediaId =
      isJsonObject(request.targetSettings) &&
      typeof request.targetSettings.coverMediaId === "string"
        ? request.targetSettings.coverMediaId
        : undefined;
    const draft = {
      content: request.content,
      title: request.title,
      mediaIds: request.mediaIds,
      targetAccounts: [attempt.accountId],
      ...(coverMediaId ? { targetSettings: { coverMediaId } } : {}),
    };
    if (value.kind === "draft")
      return { ...attempt, kind: "draft", request: draft };
    if (typeof value.postId === "string")
      return {
        ...attempt,
        kind: value.kind,
        postId: value.postId,
        request: draft,
      };
  }
  if (typeof value.postId !== "string") return undefined;
  if (
    (value.kind === "queued" || value.kind === "unknown") &&
    typeof value.deliveryId === "string" &&
    value.deliveryId.length > 0 &&
    (typeof value.scheduleId === "string" || value.scheduleId === null)
  ) {
    return {
      ...attempt,
      kind: value.kind,
      postId: value.postId,
      deliveryId: value.deliveryId,
      scheduleId: value.scheduleId,
    };
  }
}
