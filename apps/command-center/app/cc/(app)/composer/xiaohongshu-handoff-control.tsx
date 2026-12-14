"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { CcButton } from "@/app/cc/_ui/cc-button";
import { prepareXiaohongshuHandoff } from "@/app/cc/(app)/_actions/prepare-xiaohongshu-handoff";
import { sendXiaohongshuDraftLink } from "@/app/cc/(app)/_actions/send-xiaohongshu-draft-link";
import type { readXiaohongshuDraftLink } from "@/lib/cc/xiaohongshu/read-xiaohongshu-draft-link";

type XiaohongshuHandoffControlProps = {
  postId: string;
  updatedAt: string;
  dirty: boolean;
  stale: boolean;
  initialHandoff: ReturnType<typeof readXiaohongshuDraftLink>;
};

type Handoff = Awaited<ReturnType<typeof prepareXiaohongshuHandoff>>;
type TelegramResult = { kind: "ok" } | { kind: "error"; message: string };

export function XiaohongshuHandoffControl(
  props: XiaohongshuHandoffControlProps
) {
  const [handoff, setHandoff] = useState<Handoff>();
  const [expiredAt, setExpiredAt] = useState(0);
  const [isPending, setIsPending] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [telegram, setTelegram] = useState<{
    url: string;
    result: TelegramResult;
  }>();
  const needsSave = props.dirty || props.stale;
  const prepared = handoff?.kind === "ok" ? handoff : undefined;
  const latest =
    (prepared?.expiresAt ?? 0) > (props.initialHandoff?.expiresAt ?? 0)
      ? prepared
      : props.initialHandoff;
  const link = latest && latest.expiresAt > expiredAt ? latest : undefined;
  const delivery = telegram?.url === link?.url ? telegram?.result : undefined;

  useEffect(() => {
    if (!link) return;
    const timer = window.setTimeout(
      () => setExpiredAt(link.expiresAt),
      Math.max(0, link.expiresAt - Date.now())
    );
    return () => window.clearTimeout(timer);
  }, [link]);

  async function prepare() {
    if (isPending || needsSave) return;
    setIsPending(true);
    setHandoff(undefined);
    setTelegram(undefined);
    try {
      setHandoff(
        await prepareXiaohongshuHandoff({
          postId: props.postId,
          displayedUpdatedAt: props.updatedAt,
        })
      );
    } catch {
      setHandoff({
        kind: "uncertain",
        message:
          "CC could not confirm the phone link. Preparing again may use another call.",
      });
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
              Open draft on your phone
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
          <CcButton
            type="button"
            size="sm"
            disabled={isPending || needsSave}
            onClick={prepare}
          >
            {isPending ? "PREPARING…" : "PREPARE XIAOHONGSHU DRAFT"}
          </CcButton>
          <p className="text-muted-foreground text-[11px]">
            {props.dirty
              ? "Save the draft first."
              : props.stale
                ? "Reload Composer to review the latest version."
                : "Send this draft and expiring media links to MyAIBot to open it in Xiaohongshu."}
          </p>
        </>
      )}
      <p
        role="status"
        className="text-muted-foreground text-[11px] empty:sr-only"
      >
        {link &&
          !needsSave &&
          "Phone link ready. Open in Xiaohongshu to review and choose 定时发布. Media links expire after 30 minutes."}
      </p>
      {!link && handoff !== undefined && handoff.kind !== "ok" && (
        <p role="alert" className="text-cc-warn text-[11px]">
          {handoff.message}
        </p>
      )}
    </div>
  );
}
