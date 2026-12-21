import assert from "node:assert/strict";
import test from "node:test";

import { readFreepostDelivery } from "./read-freepost-delivery";

const identity = {
  accountId: "account",
  postId: "draft",
  deliveryId: "delivery",
};

function publication(data: object) {
  return {
    ...identity,
    data: {
      id: "delivery",
      postId: "draft",
      socialAccountId: "account",
      platform: "xiaohongshu",
      ...data,
    },
  };
}

test("readFreepostDelivery requires a matching confirmed publication", () => {
  const outcome = {
    status: "succeeded",
    externalId: "123",
    externalUrl: "https://example.test/note",
    warnings: [{ code: "COVER_NOT_APPLIED", platform: "xiaohongshu" }],
  };
  assert.equal(
    readFreepostDelivery(publication({ status: "QUEUED", outcome })).kind,
    "pending"
  );
  assert.equal(
    readFreepostDelivery(
      publication({ status: "SUCCEEDED", socialAccountId: "other", outcome })
    ).kind,
    "unverified"
  );
  assert.deepEqual(
    readFreepostDelivery(publication({ status: "SUCCEEDED", outcome })),
    {
      kind: "published",
      platformPostId: "123",
      url: "https://example.test/note",
      message: "Published. Freepost could not apply the selected cover.",
    }
  );
});

test("readFreepostDelivery keeps uncertainty distinct from terminal failure and cancellation", () => {
  assert.deepEqual(
    readFreepostDelivery(
      publication({
        status: "RECONCILIATION_REQUIRED",
        outcome: { status: "unknown" },
      })
    ),
    { kind: "unknown" }
  );
  assert.equal(
    readFreepostDelivery(
      publication({ status: "CANCELLED", outcome: { status: "failed" } })
    ).kind,
    "ended"
  );
  const failure = {
    status: "failed",
    code: "OFFLINE",
    retryable: true,
    retryAfter: 60,
  };
  assert.equal(
    readFreepostDelivery(
      publication({ status: "RETRY_WAIT", outcome: failure })
    ).kind,
    "pending"
  );
  assert.deepEqual(
    readFreepostDelivery(
      publication({ status: "DEAD_LETTER", outcome: failure })
    ),
    {
      kind: "ended",
      message:
        "Freepost failed to deliver this post (OFFLINE). Check Freepost before trying again.",
      retryable: true,
      retryAfterS: 60,
    }
  );
});
