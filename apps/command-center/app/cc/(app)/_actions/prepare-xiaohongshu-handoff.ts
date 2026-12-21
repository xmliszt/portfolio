"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { signAssetUrls } from "@/lib/cc/data/sign-asset-urls";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getCcOwnerStorage } from "@/lib/cc/supabase/get-cc-owner-storage";
import { getXiaohongshuDraftRevision } from "@/lib/cc/xiaohongshu/get-xiaohongshu-draft-revision";
import { prepareXiaohongshuDraft } from "@/lib/cc/xiaohongshu/prepare-xiaohongshu-draft";
import { readXiaohongshuHandoff } from "@/lib/cc/xiaohongshu/read-xiaohongshu-handoff";
import { requestXiaohongshuDraftLink } from "@/lib/cc/xiaohongshu/request-xiaohongshu-draft-link";

const MEDIA_LINK_EXPIRES_IN_S = 30 * 60;

type Handoff = ReturnType<typeof readXiaohongshuHandoff>;
type HandoffResponse =
  | Handoff
  | { kind: "error"; message: string }
  | (Extract<Handoff, { kind: "attempt" }> & { message: string })
  | {
      kind: "media";
      expiresAt: number;
      links: { label: string; url: string }[];
    };

export async function prepareXiaohongshuHandoff(options: {
  postId: string;
  displayedUpdatedAt: string;
  request:
    | { kind: "prepare" }
    | { kind: "check" }
    | { kind: "media" }
    | { kind: "retry"; preparationId: string };
}): Promise<HandoffResponse> {
  await requireCcOwner();
  const sql = getCcDatabase();
  const [post] = await sql<PostRow[]>`
    select *
    from command_center.posts
    where id = ${options.postId}
      and platform = 'xiaohongshu'
      and status in ('draft', 'scheduled')
      and updated_at = ${options.displayedUpdatedAt}::text::timestamptz
  `;
  if (post === undefined) {
    return {
      kind: "error",
      message: "Reload Composer and review the current Xiaohongshu draft.",
    };
  }
  const previous = post.xiaohongshu_draft_link;
  const revision = getXiaohongshuDraftRevision(post);
  const nowMs = Date.now();
  const existing = readXiaohongshuHandoff({
    value: previous,
    revision,
    nowMs,
  });
  const request = options.request;
  const attempt = existing.kind === "attempt" ? existing.attempt : undefined;
  const canRetry =
    request.kind === "retry" &&
    attempt !== undefined &&
    attempt.retryAt <= nowMs &&
    request.preparationId === attempt.preparationId;
  if (request.kind !== "media") {
    if (
      existing.kind === "ok" ||
      (attempt !== undefined && !canRetry) ||
      (request.kind !== "prepare" && !canRetry)
    ) {
      return existing;
    }
    if (!process.env.CC_MYAIBOT_API_KEY?.trim()) {
      return {
        kind: "error",
        message: "Ask the CC owner to configure the MyAIBot API key.",
      };
    }
  }
  const prepared = prepareXiaohongshuDraft(post);
  if (prepared.kind === "error") return prepared;
  const draft = prepared.draft;
  const paths =
    draft.kind === "images"
      ? draft.paths
      : [draft.path, ...(draft.cover ? [draft.cover] : [])];
  const expiresAt = Date.now() + MEDIA_LINK_EXPIRES_IN_S * 1_000;
  const signed = await signAssetUrls({
    paths,
    expiresInS: MEDIA_LINK_EXPIRES_IN_S,
    isDownload: false,
    getAssetStorage: getCcOwnerStorage,
  }).catch(() => undefined);
  if (signed === undefined || paths.some((path) => !signed[path])) {
    return {
      kind: "error",
      message:
        "CC could not open every attached file. Check the attachments in Composer before trying again.",
    };
  }
  if (request.kind === "media") {
    return {
      kind: "media",
      expiresAt,
      links: paths.map((path, index) => ({
        label:
          draft.kind === "images"
            ? `Copy image ${index + 1} link`
            : index === 0
              ? "Copy video link"
              : "Copy cover link",
        url: signed[path],
      })),
    };
  }
  const preparationId = crypto.randomUUID();
  const pending = {
    revision,
    preparationId,
    startedAt: Date.now(),
  };
  const claimed = await sql`
    update command_center.posts
    set xiaohongshu_draft_link = ${sql.json(pending)}
    where id = ${post.id}
      and status in ('draft', 'scheduled')
      and updated_at = ${post.updated_at}::text::timestamptz
      and xiaohongshu_draft_link is not distinct from ${previous === null ? null : sql.json(previous)}
    returning id
  `;
  if (claimed.length === 0) {
    return {
      kind: "error",
      message:
        "The draft changed or its link is being prepared. Reload Composer.",
    };
  }
  const text = { title: draft.title, content: draft.content };
  const handoff = await requestXiaohongshuDraftLink(
    draft.kind === "images"
      ? {
          ...text,
          type: "normal",
          images: draft.paths.map((path) => signed[path]),
        }
      : {
          ...text,
          type: "video",
          video: signed[draft.path],
          cover: draft.cover === undefined ? undefined : signed[draft.cover],
        }
  );
  const unresolved = { revision, preparationId };
  const next =
    handoff.kind === "ok"
      ? { ...handoff, expiresAt, revision }
      : handoff.kind === "uncertain"
        ? { ...unresolved, reason: handoff.reason, httpStatus: handoff.status }
        : attempt !== undefined
          ? unresolved
          : null;
  const [saved] = await sql<Pick<PostRow, "updated_at" | "status">[]>`
    update command_center.posts
    set xiaohongshu_draft_link = ${next === null ? null : sql.json(next)}
    where id = ${post.id}
      and xiaohongshu_draft_link ->> 'preparationId' = ${preparationId}
    returning updated_at, status
  `;
  revalidatePath("/cc", "layout");
  if (
    saved?.updated_at !== post.updated_at ||
    (saved.status !== "draft" && saved.status !== "scheduled")
  ) {
    return {
      kind: "error",
      message:
        "The saved draft changed while CC was preparing it. Reload Composer.",
    };
  }
  if (handoff.kind === "uncertain") {
    return {
      kind: "attempt",
      attempt: { preparationId, retryAt: 0 },
    };
  }
  if (handoff.kind === "error" && attempt !== undefined) {
    return {
      kind: "attempt",
      attempt: { preparationId, retryAt: 0 },
      message: handoff.message,
    };
  }
  return handoff.kind === "ok" ? { ...handoff, expiresAt } : handoff;
}
