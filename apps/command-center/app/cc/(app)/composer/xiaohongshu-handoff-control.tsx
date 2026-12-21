"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { CcButton } from "@/app/cc/_ui/cc-button";
import { prepareXiaohongshuHandoff } from "@/app/cc/(app)/_actions/prepare-xiaohongshu-handoff";
import { sendXiaohongshuDraftLink } from "@/app/cc/(app)/_actions/send-xiaohongshu-draft-link";
import type { readXiaohongshuHandoff } from "@/lib/cc/xiaohongshu/read-xiaohongshu-handoff";

import { CopyButton } from "./copy-button";

type XiaohongshuHandoffControlProps = {
  postId: string;
  updatedAt: string;
  dirty: boolean;
  stale: boolean;
  initialHandoff: ReturnType<typeof readXiaohongshuHandoff> | undefined;
  enabled: boolean;
};

type HandoffRequest = Parameters<
  typeof prepareXiaohongshuHandoff
>[0]["request"];
type MediaLinks = Extract<
  Awaited<ReturnType<typeof prepareXiaohongshuHandoff>>,
  { kind: "media" }
>;
type TelegramResult = { kind: "ok" } | { kind: "error"; message: string };

export function XiaohongshuHandoffControl(
  props: XiaohongshuHandoffControlProps
) {
  const [handoff, setHandoff] = useState<
    ReturnType<typeof readXiaohongshuHandoff> | { kind: "unknown" }
  >();
  const [media, setMedia] = useState<MediaLinks>();
  const [error, setError] = useState<string>();
  const [elapsedAt, setElapsedAt] = useState(0);
  const [isPending, setIsPending] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [telegram, setTelegram] = useState<{
    url: string;
    result: TelegramResult;
  }>();
  const needsSave = props.dirty || props.stale;
  const current = handoff ?? props.initialHandoff;
  const link =
    current?.kind === "ok" && current.expiresAt > elapsedAt
      ? current
      : undefined;
  const attempt = current?.kind === "attempt" ? current.attempt : undefined;
  const isCheckingNeeded = current?.kind === "unknown" || attempt !== undefined;
  const isPreparing = attempt !== undefined && attempt.retryAt > elapsedAt;
  const mediaLinks = media && media.expiresAt > elapsedAt ? media : undefined;
  const nextDeadline = Math.min(
    link?.expiresAt ?? Infinity,
    isPreparing ? attempt.retryAt : Infinity,
    mediaLinks?.expiresAt ?? Infinity
  );
  const delivery = telegram?.url === link?.url ? telegram?.result : undefined;

  useEffect(() => {
    if (!Number.isFinite(nextDeadline)) return;
    const timer = window.setTimeout(
      () => setElapsedAt(nextDeadline),
      Math.max(0, nextDeadline - Date.now())
    );
    return () => window.clearTimeout(timer);
  }, [nextDeadline]);

  async function requestHandoff(request: HandoffRequest) {
    if (isPending || needsSave) return;
    if (request.kind === "prepare" || request.kind === "retry") {
      const message =
        request.kind === "retry"
          ? "MyAIBot may already have charged for the previous attempt. Use another call to prepare a new phone link?"
          : "Use one MyAIBot call to prepare a phone link? If you already tried this draft, MyAIBot may have charged for that attempt.";
      if (!window.confirm(message)) return;
    }
    setIsPending(true);
    setError(undefined);
    try {
      const result = await prepareXiaohongshuHandoff({
        postId: props.postId,
        displayedUpdatedAt: props.updatedAt,
        request,
      });
      setElapsedAt(Date.now());
      if (result.kind === "error") {
        setError(result.message);
      } else if (result.kind === "media") {
        setMedia(result);
      } else {
        setHandoff(result);
        if ("message" in result) setError(result.message);
      }
    } catch {
      if (request.kind === "media") {
        setError("CC could not open the media links. Try again.");
      } else {
        setHandoff({ kind: "unknown" });
      }
    } finally {
      setIsPending(false);
    }
  }

  async function sendToTelegram() {
    if (isSending || needsSave || !link) return;
    setIsSending(true);
    setTelegram(undefined);
    try {
      setTelegram({
        url: link.url,
        result: await sendXiaohongshuDraftLink({
          postId: props.postId,
          displayedUpdatedAt: props.updatedAt,
          displayedUrl: link.url,
        }),
      });
    } catch {
      setTelegram({
        url: link.url,
        result: {
          kind: "error",
          message: "Check Telegram to see whether CC sent the link.",
        },
      });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="border-cc-line-soft flex flex-col items-start gap-y-1.5 border-t pt-2">
      {link && !needsSave ? (
        <>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <a
              className="text-primary font-semibold underline"
              href={link.url}
              target="_blank"
              rel="noreferrer"
            >
              Open phone link
            </a>
            <CcButton
              type="button"
              size="sm"
              disabled={isSending || delivery?.kind === "ok"}
              onClick={sendToTelegram}
            >
              {delivery?.kind === "ok"
                ? "SENT TO TELEGRAM"
                : isSending
                  ? "SENDING…"
                  : "SEND TO TELEGRAM"}
            </CcButton>
          </div>
          {link.qrCode !== undefined && (
            <details className="hidden md:block">
              <summary className="text-muted-foreground text-[11px]">
                Scan with your phone
              </summary>
              <Image
                src={link.qrCode}
                width={160}
                height={160}
                alt="QR code for the Xiaohongshu draft link"
                unoptimized
              />
            </details>
          )}
          {delivery?.kind === "error" && (
            <p role="alert" className="text-cc-warn text-[11px]">
              {delivery.message}
            </p>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            {(props.enabled || isCheckingNeeded) && (
              <CcButton
                type="button"
                size="sm"
                disabled={isPending || needsSave}
                onClick={() =>
                  requestHandoff({
                    kind: isCheckingNeeded ? "check" : "prepare",
                  })
                }
              >
                {isCheckingNeeded
                  ? "CHECK PHONE LINK"
                  : "PREPARE DRAFT · 1 CALL"}
              </CcButton>
            )}
            {props.enabled && attempt !== undefined && !isPreparing && (
              <CcButton
                type="button"
                size="sm"
                disabled={isPending || needsSave}
                onClick={() =>
                  requestHandoff({
                    kind: "retry",
                    preparationId: attempt.preparationId,
                  })
                }
              >
                RETRY WITH ANOTHER CALL
              </CcButton>
            )}
            <a
              className="text-primary font-semibold underline"
              href="https://www.myaibot.vip/rednote-test"
              target="_blank"
              rel="noreferrer"
            >
              Open MyAIBot ↗
            </a>
          </div>
          {needsSave && (
            <p className="text-muted-foreground text-[11px]">
              {props.dirty
                ? "Save the draft first."
                : "Reload Composer to review the latest version."}
            </p>
          )}
          <details>
            <summary className="text-muted-foreground text-[11px]">
              Transfer manually with MyAIBot
            </summary>
            <p className="text-muted-foreground text-[11px]">
              Sign in to MyAIBot and select an API key. Paste the title, copied
              caption and media links into its tool. Creating a phone link there
              uses MyAIBot calls. On your phone, use the MyAIBot page to open
              the prefilled note in Xiaohongshu. Use Save Draft if the app
              offers it. Media links expire after 30 minutes.
            </p>
            <div className="flex flex-wrap gap-x-2 gap-y-2">
              <CcButton
                type="button"
                size="sm"
                disabled={isPending || needsSave}
                onClick={() => requestHandoff({ kind: "media" })}
              >
                {mediaLinks === undefined
                  ? "GET MEDIA LINKS"
                  : "REFRESH MEDIA LINKS"}
              </CcButton>
              {!needsSave &&
                mediaLinks?.links.map((mediaLink) => (
                  <CopyButton
                    key={mediaLink.label}
                    text={mediaLink.url}
                    label={mediaLink.label}
                    size="sm"
                  />
                ))}
            </div>
          </details>
        </>
      )}
      <p
        role="status"
        className="text-muted-foreground text-[11px] empty:sr-only"
      >
        {isPending
          ? "Working…"
          : link && !needsSave
            ? "Phone link ready. Review the note in Xiaohongshu. Use Save Draft if offered, or schedule it in the app. Media links expire after 30 minutes."
            : isPreparing
              ? "CC is waiting for the phone link. Check again in a moment."
              : undefined}
      </p>
      {!link && isCheckingNeeded && !isPreparing && (
        <p role="alert" className="text-cc-warn text-[11px]">
          CC could not confirm the phone link. MyAIBot may already have used a
          call. If you opened the previous link, check your Xiaohongshu drafts
          before trying again.
        </p>
      )}
      {error !== undefined && (
        <p role="alert" className="text-cc-warn text-[11px]">
          {error}
        </p>
      )}
    </div>
  );
}
