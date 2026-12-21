import assert from "node:assert/strict";
import { test } from "node:test";

import { buildPostRow } from "@/lib/cc/testing/build-post-row";

import { prepareXiaohongshuDraft } from "./prepare-xiaohongshu-draft";
import { readXiaohongshuDraftLink } from "./read-xiaohongshu-draft-link";
import { readXiaohongshuHandoff } from "./read-xiaohongshu-handoff";
import { requestXiaohongshuDraftLink } from "./request-xiaohongshu-draft-link";

test("keeps the title, caption, hashtags and carousel order", () => {
  assert.deepEqual(
    prepareXiaohongshuDraft(
      buildPostRow({
        title: "猫咪展览",
        body: "周末见",
        hashtags: ["数字艺术"],
        assets: [
          { file: "cover.png", path: "c/cover.png" },
          { file: "second.jpg", path: "c/second.jpg" },
        ],
      })
    ),
    {
      kind: "ok",
      draft: {
        kind: "images",
        title: "猫咪展览",
        content: "周末见\n\n#数字艺术",
        paths: ["c/cover.png", "c/second.jpg"],
      },
    }
  );
});

test("includes the cover with a video and rejects any missing upload", () => {
  const video = { file: "clip.mp4", path: "c/clip.mp4" };
  const ready = prepareXiaohongshuDraft(
    buildPostRow({
      assets: [video, { file: "cover.png", path: "c/cover.png" }],
    })
  );
  assert.equal(ready.kind, "ok");
  assert.equal(ready.draft.kind, "video");
  assert.equal(ready.draft.path, "c/clip.mp4");
  assert.equal(ready.draft.cover, "c/cover.png");
  assert.equal(
    prepareXiaohongshuDraft(
      buildPostRow({ assets: [video, { file: "cover.png" }] })
    ).kind,
    "error"
  );
});

test("returns the documented full-draft phone link and rejects other origins", async (t) => {
  const previousKey = process.env.CC_MYAIBOT_API_KEY;
  process.env.CC_MYAIBOT_API_KEY = "local-test-key";
  t.after(() => {
    if (previousKey === undefined) delete process.env.CC_MYAIBOT_API_KEY;
    else process.env.CC_MYAIBOT_API_KEY = previousKey;
  });
  const draft = {
    type: "video",
    title: "猫咪展览",
    content: "周末见\n\n#数字艺术",
    video: "https://storage.example.test/clip.mp4",
    cover: "https://storage.example.test/cover.jpg",
  } as const;
  const allowedUrl = "https://www.myaibot.vip/rednote/publish/draft-1";
  const qrCode = "data:image/png;base64,iVBORw0KGgo=";
  const mocked = t.mock.method(
    globalThis,
    "fetch",
    async (url: string, request: RequestInit) => {
      assert.equal(url, "https://www.myaibot.vip/api/rednote/publish");
      assert.equal(request.method, "POST");
      assert.equal(request.redirect, "error");
      assert.deepEqual(JSON.parse(String(request.body)), {
        ...draft,
        api_key: "local-test-key",
      });
      return Response.json({
        success: true,
        data: { url: allowedUrl, qrcode: qrCode },
      });
    }
  );
  const prepared = await requestXiaohongshuDraftLink(draft);
  assert.equal(prepared.kind, "ok");
  assert.equal(prepared.url, allowedUrl);
  assert.match(prepared.qrCode ?? "", /^data:image\/png;base64,iVBORw0KGgo/);
  assert.notEqual(prepared.qrCode, qrCode);
  mocked.mock.mockImplementationOnce(async () =>
    Response.json({
      success: true,
      data: { url: "https://example.test/rednote/publish/draft-1" },
    })
  );
  assert.equal((await requestXiaohongshuDraftLink(draft)).kind, "uncertain");

  const id = "f47ac10b-58cc-4372-a567-0e02b2c3d479";
  mocked.mock.mockImplementationOnce(async () =>
    Response.json({ success: true, data: { id } })
  );
  const recovered = await requestXiaohongshuDraftLink(draft);
  assert.equal(recovered.kind, "ok");
  assert.equal(recovered.url, `https://www.myaibot.vip/rednote/publish/${id}`);

  mocked.mock.mockImplementationOnce(
    async () => new Response(null, { status: 402 })
  );
  assert.deepEqual(await requestXiaohongshuDraftLink(draft), {
    kind: "error",
    message: "The Xiaohongshu draft transfer account is out of calls.",
  });

  mocked.mock.mockImplementationOnce(
    async () => new Response(null, { status: 503 })
  );
  assert.deepEqual(await requestXiaohongshuDraftLink(draft), {
    kind: "uncertain",
    reason: "http",
    status: 503,
  });

  mocked.mock.mockImplementationOnce(async () => new Response("not JSON"));
  assert.deepEqual(await requestXiaohongshuDraftLink(draft), {
    kind: "uncertain",
    reason: "response",
    status: 200,
  });

  mocked.mock.mockImplementationOnce(async () => {
    throw new TypeError("fetch failed");
  });
  assert.deepEqual(await requestXiaohongshuDraftLink(draft), {
    kind: "uncertain",
    reason: "request",
  });
  assert.equal(mocked.mock.callCount(), 7);
});

test("keeps a previous attempt visible after the draft changes or its preparation window ends", () => {
  const value = { revision: "previous", preparationId: "attempt-1" };
  assert.deepEqual(
    readXiaohongshuHandoff({
      value: { ...value, startedAt: 10_000 },
      revision: "edited",
      nowMs: 100_000,
    }),
    {
      kind: "attempt",
      attempt: { preparationId: "attempt-1", retryAt: 70_000 },
    }
  );
  assert.deepEqual(
    readXiaohongshuHandoff({ value, revision: "edited", nowMs: 100_000 }),
    { kind: "attempt", attempt: { preparationId: "attempt-1", retryAt: 0 } }
  );
});

test("reuses only a live phone link from the displayed revision", () => {
  const value = {
    url: "https://www.myaibot.vip/rednote/publish/draft-1",
    expiresAt: 30_000,
    revision: "version-1",
  };
  assert.equal(
    readXiaohongshuDraftLink({ value, revision: "version-1", nowMs: 29_999 })
      ?.url,
    value.url
  );
  assert.equal(
    readXiaohongshuDraftLink({ value, revision: "version-2", nowMs: 29_999 }),
    undefined
  );
  assert.equal(
    readXiaohongshuDraftLink({ value, revision: "version-1", nowMs: 30_000 }),
    undefined
  );
});
