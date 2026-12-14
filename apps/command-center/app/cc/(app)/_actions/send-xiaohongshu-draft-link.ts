"use server";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getPostName } from "@/lib/cc/get-post-name";
import { sendTelegramMessage } from "@/lib/cc/telegram/send-telegram-message";
import { readXiaohongshuDraftLink } from "@/lib/cc/xiaohongshu/read-xiaohongshu-draft-link";

export async function sendXiaohongshuDraftLink(options: {
  postId: string;
  displayedUpdatedAt: string;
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
          revision: post.updated_at,
          nowMs: Date.now(),
        });
  if (post === undefined || link === undefined) {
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
      text: `Xiaohongshu draft · ${getPostName(post)}\nOpen on your phone to review and schedule it in Xiaohongshu.`,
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
