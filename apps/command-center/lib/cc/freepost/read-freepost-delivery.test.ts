import assert from "node:assert/strict";
import test from "node:test";

import { readFreepostDelivery } from "./read-freepost-delivery";

const identity = {
  accountId: "account",
  postId: "draft",
  deliveryId: "delivery",
};
const noteId = "601a87f50000000001000a07";
const noteUrl = `https://www.xiaohongshu.com/explore/${noteId}?xsec_token=fixture`;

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
    externalId: noteId,
    externalUrl: noteUrl,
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
      platformPostId: noteId,
      url: noteUrl,
      message: "Published. Freepost could not apply the selected cover.",
    }
  );
});

test("readFreepostDelivery records success without inventing a link", () => {
  for (const externalUrl of [
    null,
    `https://www.xiaohongshu.com.example.test/explore/${noteId}`,
    `https://www.xiaohongshu.com@external.test/explore/${noteId}`,
    `http://www.xiaohongshu.com/explore/${noteId}`,
    `https://www.xiaohongshu.com/user/profile/${noteId}`,
    `https://www.xiaohongshu.com/explore/anything`,
    "https://xhslink.com/o/fixture",
  ]) {
    assert.deepEqual(
      readFreepostDelivery(
        publication({
          status: "SUCCEEDED",
          outcome: { status: "succeeded", externalId: noteId, externalUrl },
        })
      ),
      {
        kind: "published",
        platformPostId: noteId,
        url: null,
        message:
          "Published via Freepost. No verified Xiaohongshu link was available.",
      }
    );
  }
});

test("readFreepostDelivery uses a verified note URL on the publication record", () => {
  const externalUrl = `https://www.xiaohongshu.com/discovery/item/${noteId}`;
  assert.deepEqual(
    readFreepostDelivery(
      publication({
        status: "SUCCEEDED",
        outcome: { status: "succeeded", externalId: null, externalUrl: null },
        externalId: noteId,
        externalUrl,
      })
    ),
    {
      kind: "published",
      platformPostId: noteId,
      url: externalUrl,
      message: "Published via Freepost.",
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
