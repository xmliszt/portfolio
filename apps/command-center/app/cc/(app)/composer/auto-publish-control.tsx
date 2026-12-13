"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { CcButton } from "@/app/cc/_ui/cc-button";
import { clearUncertainPublish } from "@/app/cc/(app)/_actions/clear-uncertain-publish";
import { publishPostNow } from "@/app/cc/(app)/_actions/publish-post-now";
import { setAutoPublish } from "@/app/cc/(app)/_actions/set-auto-publish";
import type { AutoPublishPlatformId } from "@/lib/cc/auto-publish-platforms";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { formatSgt } from "@/lib/cc/format-sgt";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { PLATFORMS } from "@/lib/cc/platforms";

import { ManagedPublishFields } from "./managed-publish-fields";
import { readManagedPublishForm } from "./read-managed-publish-form";

type AutoPublishControlProps = {
  post: PostRow;
  platformId: AutoPublishPlatformId;
  dirty: boolean;
  stale?: boolean;
};

export function AutoPublishControl(props: AutoPublishControlProps) {
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [isPending, startTransition] = useTransition();
  const formId = useId();
  const router = useRouter();
  const label = PLATFORMS[props.platformId].label;
  const managedPlatform = isManagedPublishPlatform(props.platformId)
    ? props.platformId
    : undefined;
  const post = props.post;
  const isReply =
    (post.kind === "reply" || post.kind === "comment") &&
    post.original_ref === null;

  const isPublishing =
    post.publish_claimed_at !== null && post.publish_error === null;
  const needsProviderCheck =
    post.publish_request_started_at !== null && post.publish_error !== null;

  useEffect(() => {
    if (!isPublishing || managedPlatform === undefined) return;
    const timer = window.setInterval(() => router.refresh(), 15_000);
    return () => window.clearInterval(timer);
  }, [isPublishing, managedPlatform, router]);

  function publishOptions() {
    if (managedPlatform === undefined)
      return { kind: "ok", value: undefined } as const;
    const form = document.getElementById(formId);
    if (!(form instanceof HTMLFormElement) || !form.reportValidity()) {
      setMessage(
        "Connect an account and complete its publishing options first."
      );
      return { kind: "error" } as const;
    }
    return {
      kind: "ok",
      value: readManagedPublishForm({ platform: managedPlatform, form }),
    } as const;
  }

  function handleToggle(isOn: boolean) {
    setMessage(undefined);
    const settings = isOn ? publishOptions() : undefined;
    if (settings?.kind === "error") return;
    startTransition(async () => {
      try {
        const result = await setAutoPublish({
          postId: post.id,
          isOn,
          publishOptions: settings?.value,
          displayedUpdatedAt: post.updated_at,
        });
        if (result.kind === "error") setMessage(result.message);
      } catch {
        setMessage("Could not save. Try again.");
      }
    });
  }

  function handlePostNow() {
    setMessage(undefined);
    const settings = publishOptions();
    if (
      settings.kind === "error" ||
      !window.confirm(`Post this on ${label} now?`)
    )
      return;
    startTransition(async () => {
      try {
        const result = await publishPostNow({
          postId: post.id,
          publishOptions: settings.value,
          displayedUpdatedAt: post.updated_at,
        });
        if (result.kind === "error") setMessage(result.message);
      } catch {
        setMessage(
          `Lost touch with CC while posting. Check ${label} before trying again.`
        );
      }
    });
  }

  function clearAfterChecking() {
    const startedAt = post.publish_request_started_at;
    if (startedAt === null) return;
    if (
      !window.confirm(
        "Clear this submission only if UniPost shows no pending or published post. Clear and allow a new attempt?"
      )
    )
      return;
    setMessage(undefined);
    startTransition(async () => {
      try {
        const result = await clearUncertainPublish({
          postId: post.id,
          startedAt,
        });
        if (result.kind === "error") setMessage(result.message);
      } catch {
        setMessage("Could not clear the submission. Try again.");
      }
    });
  }

  const postNowButton = (
    <CcButton
      type="button"
      size="sm"
      onClick={handlePostNow}
      disabled={isPending || props.dirty || props.stale}
    >
      {isPending ? "WORKING…" : "POST NOW VIA API"}
    </CcButton>
  );

  return (
    <div className="flex flex-col gap-y-1.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[11px] tracking-[0.04em]">
        {(() => {
          if (needsProviderCheck) {
            return (
              <>
                <a
                  href="https://app.unipost.dev"
                  target="_blank"
                  rel="noreferrer"
                  className="text-cc-warn underline"
                >
                  CHECK UNIPOST
                </a>
                <CcButton
                  type="button"
                  size="sm"
                  disabled={isPending}
                  onClick={clearAfterChecking}
                >
                  CLEAR AFTER CHECKING
                </CcButton>
              </>
            );
          }
          if (isPublishing) {
            return (
              <span className="text-primary">
                {post.publish_provider_post_id === null
                  ? `AUTO-POSTING ON ${label.toUpperCase()}…`
                  : "SUBMITTED · WAITING FOR CONFIRMATION…"}
              </span>
            );
          }
          if (post.publish_error !== null) {
            return (
              <>
                <span className="text-cc-warn">AUTO-POST FAILED</span>
                {postNowButton}
                <CcButton
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() => handleToggle(false)}
                  disabled={isPending}
                >
                  TURN OFF
                </CcButton>
              </>
            );
          }
          if (post.auto_publish && isReply) {
            return (
              <>
                <span className="text-cc-ok">
                  AUTO-POSTS AFTER ITS PARENT ✓
                </span>
                <CcButton
                  type="button"
                  size="sm"
                  onClick={() => handleToggle(false)}
                  disabled={isPending}
                >
                  TURN OFF
                </CcButton>
              </>
            );
          }
          if (post.auto_publish && post.scheduled_at !== null) {
            return (
              <>
                <span className="text-cc-ok">
                  AUTO-POSTS{" "}
                  {formatSgt({
                    date: new Date(post.scheduled_at),
                    pattern: "EEE dd MMM HH:mm",
                  })}{" "}
                  SGT ✓
                </span>
                <CcButton
                  type="button"
                  size="sm"
                  onClick={() => handleToggle(false)}
                  disabled={isPending}
                >
                  TURN OFF
                </CcButton>
              </>
            );
          }
          return (
            <>
              <CcButton
                type="button"
                size="sm"
                variant="primary"
                onClick={() => handleToggle(true)}
                disabled={
                  isPending ||
                  props.dirty ||
                  props.stale ||
                  post.status !== "scheduled" ||
                  post.scheduled_at === null
                }
              >
                {isReply
                  ? "AUTO-POST AFTER PARENT"
                  : "AUTO-POST AT SCHEDULED TIME"}
              </CcButton>
              {postNowButton}
            </>
          );
        })()}
      </div>
      {managedPlatform !== undefined &&
        !isPublishing &&
        !needsProviderCheck &&
        (!post.auto_publish || post.publish_error !== null) && (
          <ManagedPublishFields
            key={`${post.id}:${post.updated_at}`}
            postId={post.id}
            platform={managedPlatform}
            formId={formId}
          />
        )}
      {post.publish_error !== null && (
        <p className="text-cc-warn text-[12px]">{post.publish_error}</p>
      )}
      {props.dirty && post.publish_claimed_at === null && (
        <p className="text-muted-foreground text-[11px]">
          Save first: CC posts the saved text.
        </p>
      )}
      {props.stale && !props.dirty && (
        <p className="text-cc-warn text-[12px]">
          Reload Composer to review the latest saved version before publishing.
        </p>
      )}
      {message !== undefined && (
        <p role="alert" className="text-cc-warn text-[12px]">
          {message}
        </p>
      )}
    </div>
  );
}
