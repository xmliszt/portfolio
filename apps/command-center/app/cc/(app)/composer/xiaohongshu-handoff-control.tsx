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
  const [handoff, setHandoff] = useState<Handoff | undefined>(
    props.initialHandoff
  );
  const [isPending, setIsPending] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [telegram, setTelegram] = useState<TelegramResult | undefined>();
  const needsSave = props.dirty || props.stale;

  useEffect(() => {
    if (handoff?.kind !== "ok") return;
    const timer = window.setTimeout(
      () => setHandoff(undefined),
      Math.max(0, handoff.expiresAt - Date.now())
    );
    return () => window.clearTimeout(timer);
  }, [handoff]);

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
    if (isSending || needsSave || handoff?.kind !== "ok") return;
    setIsSending(true);
    setTelegram(undefined);
    try {
      setTelegram(
        await sendXiaohongshuDraftLink({
          postId: props.postId,
          displayedUpdatedAt: props.updatedAt,
        })
      );
    } catch {
      setTelegram({
        kind: "error",
        message: "Check Telegram to see whether CC sent the link.",
      });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="border-cc-line-soft flex flex-col items-start gap-y-1.5 border-t pt-2">
      {handoff?.kind === "ok" && !needsSave ? (
        <>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <a
              className="text-primary font-semibold underline"
              href={handoff.url}
              target="_blank"
              rel="noreferrer"
            >
              Open draft on your phone
            </a>
            <CcButton
              type="button"
              size="sm"
              disabled={isSending || telegram?.kind === "ok"}
              onClick={sendToTelegram}
            >
              {telegram?.kind === "ok"
                ? "SENT TO TELEGRAM"
                : isSending
                  ? "SENDING…"
                  : "SEND TO TELEGRAM"}
            </CcButton>
          </div>
          {handoff.qrCode !== undefined && (
            <details className="hidden md:block">
              <summary className="text-muted-foreground text-[11px]">
                Scan with your phone
              </summary>
              <Image
                src={handoff.qrCode}
                width={160}
                height={160}
                alt="QR code for the Xiaohongshu draft link"
                unoptimized
              />
            </details>
          )}
          {telegram?.kind === "error" && (
            <p role="alert" className="text-cc-warn text-[11px]">
              {telegram.message}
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
        {handoff?.kind === "ok" &&
          !needsSave &&
          "Phone link ready. Open in Xiaohongshu to review and choose 定时发布. Media links expire after 30 minutes."}
      </p>
      {handoff !== undefined && handoff.kind !== "ok" && (
        <p role="alert" className="text-cc-warn text-[11px]">
          {handoff.message}
        </p>
      )}
    </div>
  );
}
