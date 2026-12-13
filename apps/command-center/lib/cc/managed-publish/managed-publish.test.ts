import assert from "node:assert/strict";
import test from "node:test";

import { buildPostRow } from "@/lib/cc/testing/build-post-row";

import { buildManagedPublishRequest } from "./build-managed-publish-request";
import type { ManagedPublishOptions } from "./options";
import { prepareManagedPost } from "./prepare-managed-post";
import { readManagedDelivery } from "./read-managed-delivery";
import { readManagedPublishOptions } from "./read-managed-publish-options";
import { readProviderPostId } from "./read-provider-post-id";

const ACCOUNT_ID = "account_1";
const VIDEO = { file: "clip.mp4", path: "clip.mp4", alt: "" };
const IMAGE = { file: "image.png", path: "image.png", alt: "" };
const VIDEO_URL = "https://storage.example.test/clip.mp4";
const TIKTOK: ManagedPublishOptions = {
  kind: "tiktok",
  accountId: ACCOUNT_ID,
  privacy: "PUBLIC_TO_EVERYONE",
  confirmed: true,
  allowComments: true,
  allowDuet: false,
  allowStitch: false,
  ownBrand: true,
  paidPartnership: false,
};

test("requires an explicit audience and consent for TikTok", () => {
  assert.equal(
    readManagedPublishOptions({
      platform: "tiktok",
      value: { ...TIKTOK, privacy: undefined },
    }),
    undefined
  );
  assert.equal(
    readManagedPublishOptions({
      platform: "tiktok",
      value: { ...TIKTOK, confirmed: false },
    }),
    undefined
  );
  assert.equal(
    readManagedPublishOptions({
      platform: "tiktok",
      value: { ...TIKTOK, paidPartnership: true, privacy: "SELF_ONLY" },
    }),
    undefined
  );
});

test("builds a video post with TikTok account privacy and disclosure", () => {
  const prepared = prepareManagedPost({
    post: buildPostRow({ assets: [VIDEO], body: "Studio update" }),
    settings: TIKTOK,
  });
  assert.equal(prepared.kind, "ok");
  assert.deepEqual(
    buildManagedPublishRequest({
      post: prepared.post,
      mediaIds: ["media_1"],
      mediaUrls: [VIDEO_URL],
    }).platform_posts,
    [
      {
        account_id: ACCOUNT_ID,
        caption: "Studio update\n\n#digitalart",
        media_ids: ["media_1"],
        platform_options: {
          privacy_level: "PUBLIC_TO_EVERYONE",
          disable_comment: false,
          upload_mode: "file_upload",
          disable_duet: true,
          disable_stitch: true,
          brand_organic_toggle: true,
          brand_content_toggle: false,
        },
      },
    ]
  );
});

test("keeps YouTube title, description, visibility, and audience separate", () => {
  const prepared = prepareManagedPost({
    post: buildPostRow({
      assets: [VIDEO],
      body: "Release notes",
      title: "New release",
    }),
    settings: {
      kind: "youtube",
      accountId: ACCOUNT_ID,
      visibility: "unlisted",
      madeForKids: false,
    },
  });
  assert.equal(prepared.kind, "ok");
  assert.deepEqual(
    buildManagedPublishRequest({
      post: prepared.post,
      mediaUrls: [VIDEO_URL],
      mediaIds: [],
    }).platform_posts.at(0),
    {
      account_id: ACCOUNT_ID,
      caption: "Release notes\n\n#digitalart",
      media_urls: [VIDEO_URL],
      platform_options: {
        title: "New release",
        privacy_status: "unlisted",
        made_for_kids: false,
      },
    }
  );
});

test("validates the chosen Instagram format and leaves replies to the native app", () => {
  const settings = {
    kind: "instagram",
    accountId: ACCOUNT_ID,
    mediaType: "reels",
  } as const;
  assert.equal(
    prepareManagedPost({
      post: buildPostRow({ assets: [VIDEO, IMAGE] }),
      settings,
    }).kind,
    "error"
  );
  assert.equal(
    prepareManagedPost({
      post: buildPostRow({ assets: [VIDEO], kind: "reply" }),
      settings,
    }).kind,
    "error"
  );
  assert.equal(
    prepareManagedPost({ post: buildPostRow({ assets: [VIDEO] }), settings })
      .kind,
    "ok"
  );
});

test("picks the native URL only once the requested destination published", () => {
  const destination = {
    platform: "youtube",
    social_account_id: ACCOUNT_ID,
    status: "processing",
    url: "https://youtu.be/abc",
  };
  const target = { platform: "youtube", accountId: ACCOUNT_ID } as const;
  assert.equal(
    readProviderPostId({ id: "post_1", status: "queued" }),
    "post_1"
  );
  assert.deepEqual(
    readManagedDelivery({ ...target, data: { results: [destination] } }),
    { kind: "pending" }
  );
  assert.deepEqual(
    readManagedDelivery({
      ...target,
      data: {
        results: [
          {
            ...destination,
            status: "published",
            social_account_id: "different",
          },
        ],
      },
    }),
    { kind: "pending" }
  );
  assert.deepEqual(
    readManagedDelivery({
      ...target,
      data: { results: [{ ...destination, status: "published" }] },
    }),
    {
      kind: "published",
      platformPostId: "https://youtu.be/abc",
      url: "https://youtu.be/abc",
    }
  );
});

test("does not release a failed delivery while UniPost will retry", () => {
  const target = { platform: "linkedin", accountId: ACCOUNT_ID } as const;
  const failed = {
    platform: target.platform,
    social_account_id: ACCOUNT_ID,
    status: "failed",
    error_code: "media_error",
  };
  assert.deepEqual(
    readManagedDelivery({
      ...target,
      data: { results: [{ ...failed, retry_policy: { will_retry: true } }] },
    }),
    { kind: "pending" }
  );
  assert.equal(
    readManagedDelivery({ ...target, data: { results: [failed] } }).kind,
    "failed"
  );
});

test("records a confirmed publication even when UniPost has no external link", () => {
  assert.deepEqual(
    readManagedDelivery({
      platform: "instagram",
      accountId: ACCOUNT_ID,
      data: {
        results: [
          {
            platform: "instagram",
            social_account_id: ACCOUNT_ID,
            status: "published",
          },
        ],
      },
    }),
    { kind: "published", platformPostId: undefined, url: undefined }
  );
});

test("releases a cancelled UniPost submission", () => {
  assert.equal(
    readManagedDelivery({
      platform: "instagram",
      accountId: ACCOUNT_ID,
      data: { status: "cancelled", results: [] },
    }).kind,
    "failed"
  );
});
