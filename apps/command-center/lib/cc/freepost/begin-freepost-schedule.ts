import "server-only";

import { randomUUID } from "node:crypto";

import type { PostRow } from "@/lib/cc/data/cc-rows";
import { downloadAsset } from "@/lib/cc/data/download-asset";
import { withCcTransaction } from "@/lib/cc/db/get-cc-database";
import { isJsonObject } from "@/lib/cc/is-json-object";
import { getCcOwnerStorage } from "@/lib/cc/supabase/get-cc-owner-storage";

import { getFreepostAccount } from "./get-freepost-account";
import { getFreepostDraftRevision } from "./get-freepost-draft-revision";
import { prepareFreepostDraft } from "./prepare-freepost-draft";
import { readFreepostState } from "./read-freepost-state";
import { requestFreepost } from "./request-freepost";

const MIB = 1024 * 1024;

export async function beginFreepostSchedule(options: {
  postId: string;
  updatedAt: string;
  revision: string;
  scheduledAt: string;
  accountId: string;
  coverIndex: number | null;
}) {
  if (Date.parse(options.scheduledAt) <= Date.now()) {
    return {
      kind: "error",
      message: "The saved time has passed. Choose and save a new future time.",
    } as const;
  }
  return withCcTransaction(async (tx) => {
    const [post] = await tx<PostRow[]>`
      select * from command_center.posts
      where id = ${options.postId} and platform = 'xiaohongshu' and kind = 'post'
        and status = 'scheduled' and updated_at = ${options.updatedAt}::text::timestamptz
        and scheduled_at = ${options.scheduledAt}::timestamptz and scheduled_at > now()
        and publish_request_started_at is null and platform_post_id is null
      for update
    `;
    if (!post || getFreepostDraftRevision(post) !== options.revision)
      return {
        kind: "error",
        message: "The draft or time changed. Reload and review the saved post.",
      } as const;
    const previous = readFreepostState(post.publish_options);
    if (previous?.kind === "ended") {
      if (previous.failedRevision === options.revision) {
        return {
          kind: "error",
          message:
            "Freepost marked this delivery as non-retryable. Check the failure and save a corrected draft before scheduling again.",
        } as const;
      }
      if (previous.retryAtMs && previous.retryAtMs > Date.now()) {
        return {
          kind: "error",
          message:
            "Freepost's retry delay is still active. Check Freepost before scheduling again.",
        } as const;
      }
    }
    const draft = prepareFreepostDraft({
      post,
      coverIndex: options.coverIndex,
    });
    if (draft.kind === "error") return draft;
    const destination = await getFreepostAccount();
    if (destination.kind === "error") return destination;
    if (destination.account.id !== options.accountId) {
      return {
        kind: "error",
        message: "The configured account changed. Select it again.",
      } as const;
    }
    if (
      destination.account.nextAllowedPublishAt &&
      Date.parse(options.scheduledAt) <
        Date.parse(destination.account.nextAllowedPublishAt)
    ) {
      return {
        kind: "error",
        message: "Freepost's account pacing requires a later schedule.",
      } as const;
    }

    const usage = await requestFreepost({ path: "/usage" });
    if (usage.kind === "error") return usage;
    if (
      !isJsonObject(usage.data) ||
      typeof usage.data.postsLeftToday !== "number" ||
      usage.data.postsLeftToday < 1
    ) {
      return {
        kind: "error",
        message:
          "Freepost has no draft creations available today or could not verify the allowance.",
      } as const;
    }
    const items = [...draft.attachments, ...(draft.cover ? [draft.cover] : [])];
    const storage = await getCcOwnerStorage();
    const files = [];
    let totalBytes = 0;
    for (const item of items) {
      const bytes = await downloadAsset({
        path: item.path,
        getAssetStorage: async () => storage,
      });
      if (
        bytes.size === 0 ||
        (item.kind === "image" && bytes.size > 10 * MIB)
      ) {
        return {
          kind: "error",
          message: `${item.file} is empty or exceeds Freepost's 10 MiB image limit.`,
        } as const;
      }
      totalBytes += bytes.size;
      if (totalBytes > 100_000_000) {
        return {
          kind: "error",
          message:
            "The attachments exceed the Free plan's 100 MB media allowance.",
        } as const;
      }
      files.push({ item, bytes });
    }

    const mediaIds = [];
    for (const { item, bytes } of files) {
      const form = new FormData();
      form.set(
        "file",
        bytes.slice(0, bytes.size, item.mimeType),
        item.file.split("/").at(-1)
      );
      const uploaded = await requestFreepost({
        path: "/media",
        method: "POST",
        body: form,
      });
      if (uploaded.kind === "error") return uploaded;
      if (
        !isJsonObject(uploaded.data) ||
        typeof uploaded.data.id !== "string" ||
        !uploaded.data.id
      ) {
        return {
          kind: "error",
          message: "Freepost did not return an uploaded media ID.",
        } as const;
      }
      mediaIds.push(uploaded.data.id);
    }
    const coverMediaId = draft.cover ? mediaIds.pop() : undefined;
    const request = {
      content: draft.content,
      title: draft.title,
      targetAccounts: [options.accountId],
      mediaIds,
      ...(coverMediaId ? { targetSettings: { coverMediaId } } : {}),
    };
    const validated = await requestFreepost({
      path: "/posts/validate",
      method: "POST",
      body: request,
    });
    if (validated.kind === "error") return validated;
    if (
      !isJsonObject(validated.data) ||
      !Array.isArray(validated.data.problems)
    ) {
      return {
        kind: "error",
        message: "Freepost did not confirm draft validation.",
      } as const;
    }
    if (validated.data.problems.length > 0) {
      const problems = validated.data.problems
        .filter(isJsonObject)
        .map(({ message }) => message)
        .filter((message) => typeof message === "string")
        .join(" ");
      return {
        kind: "error",
        message: problems || "Freepost rejected the draft.",
      } as const;
    }
    const operationId = randomUUID();
    await tx`
      update command_center.posts
      set publish_options = ${tx.json({
        provider: "freepost",
        kind: "draft",
        operationId,
        accountId: options.accountId,
        scheduledAt: new Date(options.scheduledAt).toISOString(),
        request,
      })}, publish_request_started_at = now(), publish_status_checked_at = null
      where id = ${post.id}
    `;
    return { kind: "ok", operationId } as const;
  });
}
