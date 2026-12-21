import assert from "node:assert/strict";
import test from "node:test";

import { getComposerPostRows } from "@/app/cc/(app)/composer/get-composer-post-rows";
import { buildPostRow } from "@/lib/cc/testing/build-post-row";

test("Composer Timeline labels Freepost from the saved delivery state", () => {
  const manual = buildPostRow({ platform: "xiaohongshu" });
  const active = {
    ...manual,
    publish_request_started_at: "2026-11-01T00:00:00.000Z",
  };
  const attempt = {
    provider: "freepost",
    operationId: "operation",
    accountId: "account",
    scheduledAt: "2026-11-02T13:00:00.000Z",
    postId: "draft",
  };
  const delivery = {
    ...attempt,
    deliveryId: "delivery",
    scheduleId: "schedule",
  };
  const rows = getComposerPostRows([
    manual,
    { ...active, publish_options: { ...delivery, kind: "queued" } },
    { ...active, publish_options: { ...delivery, kind: "unknown" } },
    {
      ...active,
      publish_options: {
        ...attempt,
        kind: "submitting",
        request: { title: "Draft", content: "Caption", mediaIds: ["media"] },
      },
    },
    {
      ...manual,
      publish_options: { ...attempt, kind: "ended", message: "Cancelled" },
    },
    { ...manual, status: "posted" },
    buildPostRow({ auto_publish: true }),
  ]);

  assert.deepEqual(
    rows.map((row) => row.statusLabel),
    ["manual", "auto", "unknown", "pending", "manual", "posted", "auto"]
  );
});
