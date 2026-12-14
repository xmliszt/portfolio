"use server";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { sendTelegramMessage } from "@/lib/cc/telegram/send-telegram-message";
import { getXiaohongshuDraftRevision } from "@/lib/cc/xiaohongshu/get-xiaohongshu-draft-revision";
import { readXiaohongshuDraftLink } from "@/lib/cc/xiaohongshu/read-xiaohongshu-draft-link";

export async function sendXiaohongshuDraftLink(options: {
  postId: string;
  displayedUpdatedAt: string;
  displayedUrl: string;
}) {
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
  const link =
    post === undefined
      ? undefined
      : readXiaohongshuDraftLink({
          value: post.xiaohongshu_draft_link,
          revision: getXiaohongshuDraftRevision(post),
          nowMs: Date.now(),
        });
  if (link === undefined || link.url !== options.displayedUrl) {
    return {
      kind: "error",
      message: "Prepare the current draft before sending it to Telegram.",
    } as const;
  }
  if (!process.env.CC_TELEGRAM_CHAT_ID || !process.env.CC_TELEGRAM_BOT_TOKEN) {
    return {
      kind: "error",
      message: "Set up the CC Telegram bot first.",
    } as const;
  }
  try {
    await sendTelegramMessage({
      text: "Open this Xiaohongshu draft on your phone to review and schedule it.",
      buttons: [{ kind: "url", text: "Open Xiaohongshu draft", url: link.url }],
    });
    return { kind: "ok" } as const;
  } catch {
    return {
      kind: "error",
      message:
        "CC could not confirm the Telegram message. Check the bot chat before trying again.",
    } as const;
  }
}
