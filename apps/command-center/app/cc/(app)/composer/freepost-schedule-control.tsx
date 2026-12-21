"use client";

import { useState } from "react";

import { CcButton } from "@/app/cc/_ui/cc-button";
import { PopoverMenu } from "@/app/cc/_ui/popover-menu";
import { getFreepostSetup } from "@/app/cc/(app)/_actions/get-freepost-setup";
import { scheduleFreepost } from "@/app/cc/(app)/_actions/schedule-freepost";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getFreepostDraftRevision } from "@/lib/cc/freepost/get-freepost-draft-revision";
import { prepareFreepostDraft } from "@/lib/cc/freepost/prepare-freepost-draft";
import { readFreepostState } from "@/lib/cc/freepost/read-freepost-state";
import { getMediaType } from "@/lib/cc/get-media-type";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";

import { ScheduleControl } from "./schedule-control";

type FreepostScheduleControlProps = {
  post: PostRow;
  disabled: boolean;
};

const scheduleTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Singapore",
});

export function FreepostScheduleControl(props: FreepostScheduleControlProps) {
  const { post } = props;
  const [setup, setSetup] = useState<
    | Extract<Awaited<ReturnType<typeof getFreepostSetup>>, { kind: "ok" }>
    | { kind: "error"; message: string }
  >();
  const [accountId, setAccountId] = useState("");
  const [cover, setCover] = useState("");
  const [confirmedVersion, setConfirmedVersion] = useState<string>();
  const [editingTimeFor, setEditingTimeFor] = useState<string>();
  const [openedAtMs] = useState(Date.now);
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof scheduleFreepost>>>();
  const [isPending, setIsPending] = useState(false);
  const state = readFreepostState(post.publish_options);
  const scheduledAt = post.scheduled_at;
  const scheduleKey = scheduledAt ?? "unscheduled";
  const isEditingTime = editingTimeFor === scheduleKey;
  const isTimePast =
    scheduledAt !== null && Date.parse(scheduledAt) <= openedAtMs;
  const hasFutureTime =
    post.status === "scheduled" && scheduledAt !== null && !isTimePast;
  const coverIndex = cover === "" ? null : Number(cover);
  const draft = prepareFreepostDraft({ post, coverIndex });
  const revision = getFreepostDraftRevision(post);
  const reviewVersion = JSON.stringify([
    post.updated_at,
    revision,
    scheduledAt,
    accountId,
    coverIndex,
  ]);
  const isConfirmed = confirmedVersion === reviewVersion;
  const canReview =
    !props.disabled &&
    hasFutureTime &&
    !isEditingTime &&
    !!accountId &&
    draft.kind === "ok";
  const assets = parsePostAssets(post.assets);
  const isError = result?.kind === "error" || result?.kind === "failed";

  function changeTime(editing: boolean) {
    setEditingTimeFor(editing ? scheduleKey : undefined);
    setConfirmedVersion(undefined);
    setResult(undefined);
  }

  async function loadAccount() {
    setAccountId("");
    setConfirmedVersion(undefined);
    setResult(undefined);
    setIsPending(true);
    try {
      setSetup(await getFreepostSetup());
    } catch {
      setSetup({
        kind: "error",
        message: "Could not check the Freepost account.",
      });
    } finally {
      setIsPending(false);
    }
  }

  function handleConfirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canReview || !isConfirmed || !scheduledAt || isPending) return;
    run({
      kind: "confirm",
      postId: post.id,
      accountId,
      scheduledAt,
      updatedAt: post.updated_at,
      revision,
      coverIndex,
      confirmed: isConfirmed,
    });
  }

  async function run(input: Parameters<typeof scheduleFreepost>[0]) {
    setIsPending(true);
    setResult(undefined);
    setConfirmedVersion(undefined);
    try {
      setResult(await scheduleFreepost(input));
    } catch {
      setResult({
        kind: "error",
        message: "Reload Composer and check the Freepost schedule status.",
      });
    } finally {
      setIsPending(false);
    }
  }

  if (state && state.kind !== "ended") {
    const canRetry =
      state.kind === "draft" ||
      state.kind === "ready" ||
      state.kind === "submitting";
    return (
      <div className="flex flex-col gap-y-1 text-[12px]">
        <p>
          {state.kind === "queued"
            ? "Scheduled in Freepost. Waiting for delivery."
            : state.kind === "unknown"
              ? "Freepost could not confirm delivery. Check Xiaohongshu and reconcile in Freepost."
              : "Freepost scheduling in progress."}
        </p>
        {state.kind === "queued" && (
          <p>
            Freepost time · {scheduleTime.format(new Date(state.scheduledAt))}{" "}
            SGT
          </p>
        )}
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          <CcButton
            type="button"
            disabled={isPending}
            onClick={() =>
              run({
                kind: "check",
                postId: post.id,
                operationId: state.operationId,
              })
            }
          >
            Check delivery
          </CcButton>
          {canRetry && hasFutureTime && (
            <CcButton
              type="button"
              disabled={isPending}
              onClick={() =>
                run({
                  kind: "retry",
                  postId: post.id,
                  operationId: state.operationId,
                })
              }
            >
              Retry confirmed schedule
            </CcButton>
          )}
          {state.kind !== "unknown" && (
            <CcButton
              type="button"
              disabled={isPending}
              onClick={() =>
                run({
                  kind: "cancel",
                  postId: post.id,
                  operationId: state.operationId,
                })
              }
            >
              Cancel Freepost schedule
            </CcButton>
          )}
        </div>
        <p role={isError ? "alert" : "status"}>
          {isPending ? "Checking Freepost…" : result?.message}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-y-1 text-[12px]">
      {state?.message && <p role="status">{state.message}</p>}
      {post.status === "posted" && post.url === null && state?.publication && (
        <p>Freepost delivery ID · {state.publication.deliveryId}</p>
      )}
      {post.status !== "posted" && (
        <PopoverMenu
          label="SCHEDULE VIA FREEPOST"
          widthClassName="w-[min(380px,90vw)]"
          panelClassName="max-h-[min(70dvh,32rem)] overflow-y-auto"
        >
          <p>
            Save the time in CC, then confirm the schedule to send it to
            Freepost.
          </p>
          <ScheduleControl
            key={scheduleKey}
            post={post}
            freepost={{ onEditingChange: changeTime, disabled: isPending }}
          />
          <p role="status">
            {isEditingTime
              ? "Save the changed time before confirming."
              : scheduledAt === null
                ? "No time saved. Choose a future time in SGT."
                : isTimePast
                  ? "The saved time has passed. Choose a new time."
                  : hasFutureTime
                    ? "Time saved in CC."
                    : "Save this time in CC before confirming."}
          </p>
          <form
            onSubmit={handleConfirm}
            aria-label="Schedule via Freepost"
            className="flex flex-col gap-y-2"
          >
            <CcButton type="button" disabled={isPending} onClick={loadAccount}>
              {setup?.kind === "ok"
                ? "Refresh Freepost account"
                : "Check Freepost account"}
            </CcButton>
            {setup?.kind === "error" && <p role="alert">{setup.message}</p>}
            {setup?.kind === "ok" && (
              <>
                {!setup.account.runnerStatusReported && (
                  <p role="status">
                    Freepost did not report whether Desktop is online. Check the
                    app before confirming.
                  </p>
                )}
                <label className="flex flex-col gap-y-1">
                  Xiaohongshu account
                  <select
                    className="cc-input"
                    required
                    value={accountId}
                    disabled={isPending}
                    onChange={(event) => {
                      setAccountId(event.target.value);
                      setConfirmedVersion(undefined);
                    }}
                  >
                    <option value="">Select account</option>
                    <option value={setup.account.id}>
                      {setup.account.externalId} · {setup.account.id}
                    </option>
                  </select>
                </label>
                {accountId &&
                  assets.some(
                    (asset) => getMediaType(asset.file)?.kind === "video"
                  ) && (
                    <label className="flex flex-col gap-y-1">
                      Video cover
                      <select
                        className="cc-input"
                        value={cover}
                        disabled={isPending}
                        onChange={(event) => {
                          setCover(event.target.value);
                          setConfirmedVersion(undefined);
                        }}
                      >
                        <option value="">Use platform cover</option>
                        {assets.map((asset, index) =>
                          getMediaType(asset.file)?.kind === "image" ? (
                            <option key={index} value={index}>
                              {asset.file}
                            </option>
                          ) : null
                        )}
                      </select>
                    </label>
                  )}
                {props.disabled ? (
                  <p role="status">Save the draft changes before confirming.</p>
                ) : draft.kind === "error" ? (
                  <p role="alert">{draft.message}</p>
                ) : (
                  accountId && (
                    <>
                      <div
                        className="max-h-40 overflow-auto border p-2"
                        aria-label="Freepost draft preview"
                      >
                        <p className="font-semibold">{draft.title}</p>
                        <p className="whitespace-pre-wrap">{draft.content}</p>
                        <ul className="mt-1">
                          {draft.attachments.map((asset, index) => (
                            <li key={index}>{asset.file}</li>
                          ))}
                          {draft.cover && <li>Cover · {draft.cover.file}</li>}
                        </ul>
                        {draft.omittedVideoAlt && (
                          <>
                            <p>
                              Freepost will omit this video alt text. It stays
                              saved in CC.
                            </p>
                            <p className="whitespace-pre-wrap">
                              {draft.omittedVideoAlt}
                            </p>
                          </>
                        )}
                      </div>
                      {hasFutureTime && !isEditingTime && (
                        <p>
                          Publish time ·{" "}
                          {scheduleTime.format(new Date(scheduledAt))} SGT
                        </p>
                      )}
                      <p>
                        Keep Freepost Desktop open, online and signed in at the
                        scheduled time.
                      </p>
                      <label className="flex items-start gap-x-2">
                        <input
                          type="checkbox"
                          required
                          checked={isConfirmed}
                          disabled={!canReview || isPending}
                          onChange={(event) =>
                            setConfirmedVersion(
                              event.target.checked ? reviewVersion : undefined
                            )
                          }
                        />
                        <span>
                          I confirm this draft, account, media and time. This
                          post needs no Creator Center-only declarations,
                          including an AI content declaration.
                        </span>
                      </label>
                      <CcButton
                        type="submit"
                        variant="primary"
                        disabled={!canReview || !isConfirmed || isPending}
                      >
                        Confirm Freepost schedule
                      </CcButton>
                    </>
                  )
                )}
              </>
            )}
            <p role={isError ? "alert" : "status"}>
              {isPending ? "Working with Freepost…" : result?.message}
            </p>
          </form>
        </PopoverMenu>
      )}
    </div>
  );
}
