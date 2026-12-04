import assert from "node:assert/strict";
import { test } from "node:test";

import { readYoutubeCounts } from "./read-youtube-counts";

const html = `"videoDetails":{"videoId":"dQw4w9WgXcQ","viewCount":"1843372522"},"likeCount":"19528564"`;

test("reads views and likes of the video", () => {
  assert.deepEqual(readYoutubeCounts({ html, videoId: "dQw4w9WgXcQ" }), {
    views: 1_843_372_522,
    likes: 19_528_564,
  });
});

test("returns undefined when the page is not that video", () => {
  assert.equal(readYoutubeCounts({ html, videoId: "other" }), undefined);
});
