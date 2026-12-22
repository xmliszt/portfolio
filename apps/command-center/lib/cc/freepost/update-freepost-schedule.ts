import "server-only";

import isEqual from "lodash/isEqual.js";

import type { PostRow } from "@/lib/cc/data/cc-rows";
import { notifyPublishOutcome } from "@/lib/cc/data/notify-publish-outcome";
import { syncPostReminders } from "@/lib/cc/data/sync-post-reminders";
import { withCcTransaction } from "@/lib/cc/db/get-cc-database";
import { isJsonObject } from "@/lib/cc/is-json-object";
import type { Json } from "@/lib/cc/supabase/__generated__/types";

import { getFreepostAccount } from "./get-freepost-account";
import { getFreepostDraftRevision } from "./get-freepost-draft-revision";
import { readFreepostDelivery } from "./read-freepost-delivery";
import { type FreepostState, readFreepostState } from "./read-freepost-state";
import { requestFreepost } from "./request-freepost";

export type FreepostActionResult =
  | { kind: "ok"; message: string }
  | { kind: "ready"; message: string }
  | { kind: "error"; message: string }
  | { kind: "failed"; message: string }
  | { kind: "published"; message: string };

type ConfirmedPublication = {
  kind: "confirmed";
  post: PostRow;
  postedAt: Date;
  delivery: Extract<
    ReturnType<typeof readFreepostDelivery>,
    { kind: "published" }
  >;
};

const REPLAY_WINDOW_MS = 10 * 60_000;

export async function updateFreepostSchedule(options: {
  postId: string;
  operationId: string;
  command: "create" | "submit" | "check" | "cancel";
}) {
  const result = await withCcTransaction<
    FreepostActionResult | ConfirmedPublication
  >(async (tx) => {
    const [post] = await tx<PostRow[]>`
      select * from command_center.posts
      where id = ${options.postId} and platform = 'xiaohongshu' and status = 'scheduled'
        and publish_request_started_at is not null
      for update
    `;
    const state = readFreepostState(post?.publish_options);
    if (
      !post ||
      !state ||
      state.operationId !== options.operationId ||
      state.kind === "ended"
    ) {
      return {
        kind: "error",
        message: "The Freepost schedule changed. Reload and check its status.",
      };
    }
    if (options.command === "create" && state.kind !== "draft") {
      return { kind: "ok", message: "Freepost draft saved." };
    }

    async function save(
      next: { [key: string]: Json | undefined },
      ended = false
    ) {
      await tx`
        update command_center.posts
        set publish_options = ${tx.json({ ...next, provider: "freepost" })},
            publish_request_started_at = case when ${ended} then null else publish_request_started_at end
        where id = ${options.postId}
      `;
    }

    async function end(
      message: string,
      details?: Pick<
        Extract<FreepostState, { kind: "ended" }>,
        "failedRevision" | "retryAtMs" | "publication"
      >
    ): Promise<FreepostActionResult> {
      if (!state) throw new Error("Missing Freepost state.");
      await save(
        {
          kind: "ended",
          operationId: state.operationId,
          accountId: state.accountId,
          scheduledAt: state.scheduledAt,
          message,
          ...details,
        },
        true
      );
      return { kind: "ok", message };
    }

    if (state.kind === "draft" || state.kind === "ready") {
      if (options.command === "cancel")
        return end("Freepost scheduling stopped. The CC draft is editable.");
      if (state.kind === "draft") {
        if (options.command !== "create")
          return { kind: "ok", message: "Freepost draft creation is pending." };
        if (Date.parse(state.scheduledAt) <= Date.now())
          return {
            ...(await end("The schedule time has passed. Choose a new time.")),
            kind: "error",
          };
        if (
          Date.now() - Date.parse(post.publish_request_started_at ?? "") >
          REPLAY_WINDOW_MS
        )
          return {
            kind: "error",
            message:
              "The Freepost draft retry window has closed. Check Freepost and cancel this attempt before starting again.",
          };
        const created = await requestFreepost({
          path: "/posts",
          method: "POST",
          body: state.request,
          key: `cc-draft-${state.operationId}`,
        });
        if (created.kind === "error") return created;
        if (
          !isJsonObject(created.data) ||
          typeof created.data.id !== "string" ||
          !created.data.id ||
          created.data.status !== "DRAFT" ||
          !Array.isArray(created.data.targetAccounts) ||
          created.data.targetAccounts.length !== 1 ||
          created.data.targetAccounts[0] !== state.accountId
        ) {
          return {
            kind: "error",
            message: "Freepost did not confirm the saved draft and account.",
          };
        }
        await save({
          kind: "ready",
          operationId: state.operationId,
          accountId: state.accountId,
          scheduledAt: state.scheduledAt,
          postId: created.data.id,
          request: state.request,
        });
        return { kind: "ok", message: "Freepost draft saved." };
      }
      if (options.command !== "submit")
        return {
          kind: "ok",
          message: "The Freepost draft is ready to schedule.",
        };
      const destination = await getFreepostAccount();
      if (destination.kind === "error") return destination;
      if (destination.account.id !== state.accountId)
        return {
          kind: "error",
          message: "The configured Freepost account changed.",
        };
      if (Date.parse(state.scheduledAt) <= Date.now())
        return end("The schedule time has passed. Choose a new time.");
      await save({ ...state, kind: "submitting" });
      await tx`
        update command_center.posts
        set publish_request_started_at = now()
        where id = ${options.postId}
      `;
      return {
        kind: "ready",
        message: "Freepost schedule is ready to submit.",
      };
    }

    const path = `/posts/${encodeURIComponent(state.postId)}`;
    let current: Extract<FreepostState, { kind: "queued" | "unknown" }>;
    if (state.kind === "submitting") {
      const { request, ...submission } = state;
      const details = await requestFreepost({ path });
      if (details.kind === "error") return details;
      const draft =
        isJsonObject(details.data) && details.data.id === state.postId
          ? details.data
          : undefined;
      const targets = Array.isArray(draft?.targets) ? draft.targets : [];
      const target = targets
        .filter(isJsonObject)
        .find(
          (entry) =>
            entry.socialAccountId === state.accountId &&
            entry.platform === "xiaohongshu"
        );
      if (
        typeof target?.latestPublicationId === "string" &&
        target.latestPublicationId
      ) {
        current = {
          ...submission,
          kind: "queued",
          deliveryId: target.latestPublicationId,
          scheduleId: null,
        };
        await save(current);
      } else {
        if (
          options.command === "cancel" &&
          target &&
          target.latestPublicationId === null
        ) {
          const deleted = await requestFreepost({ path, method: "DELETE" });
          if (
            deleted.kind === "ok" &&
            isJsonObject(deleted.data) &&
            (deleted.data.cancelled === true ||
              (deleted.data.deleted === true &&
                deleted.data.archived === false))
          ) {
            return end("Freepost confirmed the schedule was stopped.");
          }
        }
        if (
          options.command !== "submit" ||
          !target ||
          target.latestPublicationId !== null ||
          Date.parse(state.scheduledAt) <= Date.now() ||
          Date.now() - Date.parse(post.publish_request_started_at ?? "") >
            REPLAY_WINDOW_MS
        ) {
          return {
            kind: "error",
            message:
              "Freepost has not confirmed this submission. Check the post in Freepost before sending it again.",
          };
        }
        const destination = await getFreepostAccount();
        if (destination.kind === "error") return destination;
        if (destination.account.id !== state.accountId)
          return {
            kind: "error",
            message: "The configured Freepost account changed.",
          };
        const media = Array.isArray(draft?.media)
          ? draft.media.filter(isJsonObject)
          : [];
        const mediaIds = media
          .filter(
            (asset) =>
              typeof asset.id === "string" && typeof asset.position === "number"
          )
          .toSorted(
            (left, right) => Number(left.position) - Number(right.position)
          )
          .map((asset) => asset.id);
        const coverMediaId = isJsonObject(target.settings)
          ? target.settings.coverMediaId
          : undefined;
        if (
          draft?.status !== "DRAFT" ||
          draft.contentFormat !== "plain" ||
          draft.content !== request.content ||
          draft.title !== request.title ||
          (target.contentOverride != null &&
            target.contentOverride !== request.content) ||
          targets.length !== 1 ||
          !isEqual(draft.targetAccounts, request.targetAccounts) ||
          media.length !== request.mediaIds.length ||
          !isEqual(mediaIds, request.mediaIds) ||
          (coverMediaId ?? undefined) !== request.targetSettings?.coverMediaId
        ) {
          return {
            kind: "error",
            message:
              "The Freepost draft changed. Cancel this attempt and review the CC draft before scheduling again.",
          };
        }
        const scheduled = await requestFreepost({
          path: `${path}/schedule`,
          method: "POST",
          body: { scheduledAt: state.scheduledAt },
          key: `cc-schedule-${state.operationId}`,
        });
        if (scheduled.kind === "error") return scheduled;
        if (
          !isJsonObject(scheduled.data) ||
          scheduled.data.status !== "pending" ||
          typeof scheduled.data.deliveryId !== "string" ||
          !scheduled.data.deliveryId ||
          typeof scheduled.data.scheduleId !== "string" ||
          !scheduled.data.scheduleId
        ) {
          return {
            kind: "error",
            message:
              "Freepost returned no schedule receipt. Check its status before posting.",
          };
        }
        await save({
          ...submission,
          kind: "queued",
          deliveryId: scheduled.data.deliveryId,
          scheduleId: scheduled.data.scheduleId,
        });
        return { kind: "ok", message: "Freepost accepted the schedule." };
      }
    } else {
      current = state;
    }

    const response = await requestFreepost({
      path: `/publications/${encodeURIComponent(current.deliveryId)}`,
    });
    if (response.kind === "error") return response;
    const delivery = readFreepostDelivery({ ...current, data: response.data });
    switch (delivery.kind) {
      case "published": {
        const postedAt = new Date();
        const postedAtIso = postedAt.toISOString();
        await tx`
          update command_center.posts
          set status = 'posted', posted_at = ${postedAtIso}, updated_at = ${postedAtIso},
              url = ${delivery.url}, platform_post_id = ${delivery.platformPostId}
          where id = ${options.postId}
        `;
        await tx`
          update command_center.reminders
          set done_at = ${postedAtIso}
          where post_id = ${options.postId} and kind = 'post' and done_at is null
        `;
        await syncPostReminders({
          postId: post.id,
          status: "posted",
          kind: post.kind,
          repostAs: post.repost_as,
          parentPostId: post.parent_post_id,
          campaignId: post.campaign_id,
          scheduledAt: post.scheduled_at,
          postedAt: postedAtIso,
          transaction: tx,
        });
        await end(delivery.message, {
          publication: {
            postId: current.postId,
            deliveryId: current.deliveryId,
          },
        });
        return { kind: "confirmed", post, postedAt, delivery };
      }
      case "ended": {
        const finished = await end(
          delivery.message,
          "retryable" in delivery
            ? {
                failedRevision: delivery.retryable
                  ? undefined
                  : getFreepostDraftRevision(post),
                retryAtMs: delivery.retryAfterS
                  ? Date.now() + delivery.retryAfterS * 1000
                  : undefined,
              }
            : undefined
        );
        return "retryable" in delivery
          ? { ...finished, kind: "failed" }
          : finished;
      }
      case "unknown":
        await save({ ...current, kind: "unknown" });
        return {
          kind: "error",
          message:
            "Freepost could not confirm delivery. Check Xiaohongshu and reconcile in Freepost.",
        };
      case "pending":
        if (current.kind === "unknown") {
          await save({ ...current, kind: "queued" });
        }
        if (options.command === "cancel") {
          const cancelled = current.scheduleId
            ? await requestFreepost({
                path: `/schedules/${encodeURIComponent(current.scheduleId)}/cancel`,
                method: "POST",
              })
            : await requestFreepost({ path, method: "DELETE" });
          if (
            cancelled.kind === "ok" &&
            isJsonObject(cancelled.data) &&
            (current.scheduleId
              ? cancelled.data.id === current.scheduleId &&
                cancelled.data.status === "cancelled"
              : cancelled.data.cancelled === true)
          )
            return end("Freepost confirmed cancellation.");
          return {
            kind: "error",
            message:
              "Freepost has not confirmed cancellation. Check the schedule in Freepost.",
          };
        }
        return { kind: "ok", message: "Freepost delivery is pending." };
      case "unverified":
        return {
          kind: "error",
          message: "Freepost did not confirm the delivery details.",
        };
    }
  });
  if (result.kind !== "confirmed") return result;
  await notifyPublishOutcome({
    post: result.post,
    now: result.postedAt,
    outcome: { kind: "posted", url: result.delivery.url ?? undefined },
  });
  return result.delivery;
}
