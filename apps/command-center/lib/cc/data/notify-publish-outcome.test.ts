import assert from "node:assert/strict";
import { test } from "node:test";

import { buildPostRow } from "@/lib/cc/testing/build-post-row";

import { notifyPublishOutcome } from "./notify-publish-outcome";

test("sends Xiaohongshu success to the configured chat with a post or Composer link", async (context) => {
  const previousEnvironment = process.env;
  process.env = {
    NODE_ENV: "test",
    CC_TELEGRAM_BOT_TOKEN: "test-bot",
    CC_TELEGRAM_CHAT_ID: "test-chat",
  };
  context.after(() => {
    process.env = previousEnvironment;
  });
  const fetch = context.mock.method(globalThis, "fetch", async () =>
    Response.json({ ok: true, result: { message_id: 1 } })
  );
  const post = buildPostRow({ platform: "xiaohongshu", title: "Video post" });
  const now = new Date("2026-12-21T12:32:00Z");
  const url = "https://www.xiaohongshu.com/explore/601a87f50000000001000a07";

  await notifyPublishOutcome({ post, now, outcome: { kind: "posted", url } });
  await notifyPublishOutcome({
    post,
    now,
    outcome: { kind: "posted", url: undefined },
  });
  await notifyPublishOutcome({
    post,
    now,
    outcome: { kind: "failed", error: "Freepost failed." },
  });

  assert.deepEqual(
    fetch.mock.calls.map(({ arguments: [url, request] }) => {
      assert.equal(url, "https://api.telegram.org/bottest-bot/sendMessage");
      assert.ok(request);
      assert.equal(request.method, "POST");
      assert.ok(typeof request.body === "string");
      return JSON.parse(request.body);
    }),
    [
      {
        chat_id: "test-chat",
        text: "✅ Auto-posted · 小红书 · 20:32\nVideo post",
        link_preview_options: { is_disabled: true },
        reply_markup: { inline_keyboard: [[{ text: "Open the post", url }]] },
      },
      {
        chat_id: "test-chat",
        text: "✅ Auto-posted · 小红书 · 20:32\nVideo post",
        link_preview_options: { is_disabled: true },
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "Open in CC",
                url: "https://cc.liyuxuan.dev/composer?post=post-1",
              },
            ],
          ],
        },
      },
    ]
  );
});
