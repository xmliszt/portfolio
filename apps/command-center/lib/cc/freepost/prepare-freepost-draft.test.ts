import assert from "node:assert/strict";
import test from "node:test";

import { buildPostRow } from "@/lib/cc/testing/build-post-row";

import { prepareFreepostDraft } from "./prepare-freepost-draft";

test("prepareFreepostDraft preserves the video and puts the explicitly selected image in the cover", () => {
  const post = buildPostRow({
    title: "短片",
    body: "Caption",
    hashtags: ["topic"],
    assets: [
      { file: "cover.png", path: "assets/cover.png" },
      { file: "video.mp4", path: "assets/video.mp4" },
    ],
  });
  assert.deepEqual(prepareFreepostDraft({ post, coverIndex: 0 }), {
    kind: "ok",
    title: "短片",
    content: "Caption\n\n#topic",
    attachments: [
      {
        kind: "video",
        mimeType: "video/mp4",
        file: "video.mp4",
        path: "assets/video.mp4",
      },
    ],
    cover: {
      kind: "image",
      mimeType: "image/png",
      file: "cover.png",
      path: "assets/cover.png",
    },
  });
  assert.equal(prepareFreepostDraft({ post, coverIndex: null }).kind, "error");
  assert.equal(prepareFreepostDraft({ post, coverIndex: 1 }).kind, "error");
});

test("prepareFreepostDraft rejects unsupported or incomplete saved assets and fields", () => {
  const cases = [
    { assets: [{ file: "a.png", path: "assets/a.png", alt: "described" }] },
    { assets: [{ file: "a.png" }] },
    { assets: [{ file: "a.gif", path: "assets/a.gif" }] },
    { assets: [{ file: "a.png", path: "assets/a.png" }, {}] },
    { link: "https://example.test" },
    { body: "🙂".repeat(501) },
    { hashtags: Array.from({ length: 11 }, (_, index) => `topic${index}`) },
  ];
  for (const fields of cases) {
    const post = buildPostRow(fields);
    assert.equal(
      prepareFreepostDraft({ post, coverIndex: null }).kind,
      "error"
    );
  }
});
