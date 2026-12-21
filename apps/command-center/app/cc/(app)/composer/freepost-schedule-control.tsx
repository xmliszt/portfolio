"use client";

import { useState, useTransition } from "react";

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
  const [confirmed, setConfirmed] = useState(false);
  const [openedAtMs] = useState(Date.now);
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof scheduleFreepost>>>();
  const [isPending, startTransition] = useTransition();
  const state = readFreepostState(post.publish_options);
  const scheduledAt = post.scheduled_at;
  const hasFutureTime =
    post.status === "scheduled" &&
    scheduledAt !== null &&
    Date.parse(scheduledAt) > openedAtMs;
  const coverIndex = cover === "" ? null : Number(cover);
  const draft = prepareFreepostDraft({ post, coverIndex });
  const assets = parsePostAssets(post.assets);
  const isError = result?.kind === "error" || result?.kind === "failed";

  function loadAccount() {
    setAccountId("");
    setConfirmed(false);
    setResult(undefined);
    startTransition(async () => {
      try {
        setSetup(await getFreepostSetup());
      } catch {
        setSetup({
          kind: "error",
          message: "Could not check the Freepost account.",
        });
      }
    });
  }

  function handleConfirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      props.disabled ||
      !hasFutureTime ||
      !confirmed ||
      !accountId ||
      draft.kind !== "ok"
    )
      return;
    run({
      kind: "confirm",
      postId: post.id,
      accountId,
      scheduledAt,
      updatedAt: post.updated_at,
      revision: getFreepostDraftRevision(post),
      coverIndex,
      confirmed,
    });
  }

  function run(input: Parameters<typeof scheduleFreepost>[0]) {
    startTransition(async () => {
      try {
        setResult(await scheduleFreepost(input));
      } catch {
        setResult({
          kind: "error",
          message: "Reload Composer and check the Freepost schedule status.",
        });
      }
      setConfirmed(false);
    });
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
      {post.status !== "posted" && (
        <PopoverMenu
          label="SCHEDULE VIA FREEPOST"
          widthClassName="w-[min(360px,90vw)]"
        >
          <form
            onSubmit={handleConfirm}
            aria-label="Schedule via Freepost"
            className="flex flex-col gap-y-2"
          >
            {props.disabled ? (
              <p>Save the draft before scheduling.</p>
            ) : !hasFutureTime ? (
              <p>Set a future time using Schedule.</p>
            ) : (
              <>
                <p>
                  Keep Freepost Desktop open, online and signed in at the
                  scheduled time. Jobs can run late if it goes offline.
                </p>
                <CcButton
                  type="button"
                  disabled={isPending}
                  onClick={loadAccount}
                >
                  {setup?.kind === "ok"
                    ? "Refresh Freepost account"
                    : "Check Freepost account"}
                </CcButton>
                {setup?.kind === "error" && <p role="alert">{setup.message}</p>}
                {setup?.kind === "ok" && (
                  <>
                    {!setup.account.runnerStatusReported && (
                      <p role="status">
                        Freepost did not report whether Desktop is online. Check
                        the app before confirming.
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
                          setConfirmed(false);
                        }}
                      >
                        <option value="">Select account</option>
                        <option value={setup.account.id}>
                          {setup.account.externalId} · {setup.account.id}
                        </option>
                      </select>
                    </label>
                    {assets.some(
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
                            setConfirmed(false);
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
                    {draft.kind === "error" ? (
                      <p role="alert">{draft.message}</p>
                    ) : (
                      <>
                        <div className="max-h-40 overflow-auto border p-2">
                          <p className="font-semibold">{draft.title}</p>
                          <p className="whitespace-pre-wrap">{draft.content}</p>
                          <ul className="mt-1">
                            {draft.attachments.map((asset, index) => (
                              <li key={index}>{asset.file}</li>
                            ))}
                            {draft.cover && <li>Cover · {draft.cover.file}</li>}
                          </ul>
                        </div>
                        <p>{scheduleTime.format(new Date(scheduledAt))} SGT</p>
                        <label className="flex items-start gap-x-2">
                          <input
                            type="checkbox"
                            required
                            checked={confirmed}
                            disabled={isPending}
                            onChange={(event) =>
                              setConfirmed(event.target.checked)
                            }
                          />
                          <span>
                            I confirm this draft, account and time. This post
                            needs no Creator Center-only declarations, including
                            an AI content declaration.
                          </span>
                        </label>
                        <CcButton
                          type="submit"
                          variant="primary"
                          disabled={isPending || !confirmed || !accountId}
                        >
                          Confirm Freepost schedule
                        </CcButton>
                      </>
                    )}
                  </>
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
