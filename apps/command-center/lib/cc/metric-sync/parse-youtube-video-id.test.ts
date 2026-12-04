import assert from "node:assert/strict";
import { test } from "node:test";

import { parseYoutubeVideoId } from "./parse-youtube-video-id";

test("reads the id from watch, Shorts and short links", () => {
  for (const url of [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/watch?feature=share&v=dQw4w9WgXcQ",
    "https://youtube.com/shorts/dQw4w9WgXcQ?si=abc",
    "https://youtu.be/dQw4w9WgXcQ",
  ]) {
    assert.equal(parseYoutubeVideoId(url), "dQw4w9WgXcQ", url);
  }
});

test("returns undefined for other links", () => {
  assert.equal(parseYoutubeVideoId("https://www.youtube.com/@me"), undefined);
});
