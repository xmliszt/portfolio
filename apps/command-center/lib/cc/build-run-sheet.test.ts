import assert from "node:assert/strict";
import test from "node:test";

import { buildRunSheet } from "@/app/cc/(app)/_overview/build-run-sheet";

import { buildPostRow } from "./testing/build-post-row";

test("offers manual upload for a scheduled Xiaohongshu post with old draft metadata", () => {
  const post = buildPostRow({
    platform: "xiaohongshu",
    xiaohongshu_draft_link: {
      preparationId: "previous-attempt",
      revision: "previous-version",
      startedAt: Date.parse("2026-11-02T11:45:00Z"),
    },
  });

  const { items } = buildRunSheet({
    posts: [post],
    now: new Date("2026-11-02T12:00:00Z"),
  });

  assert.equal(items.at(0)?.status, "next");
  assert.equal(items.at(0)?.timeLabel, "21:00");
  assert.equal(items.at(0)?.copyText, "Hello\n\n#digitalart");
  assert.deepEqual(items.at(0)?.open, {
    kind: "copy-then-open",
    url: "https://creator.xiaohongshu.com/publish/publish",
  });
});
