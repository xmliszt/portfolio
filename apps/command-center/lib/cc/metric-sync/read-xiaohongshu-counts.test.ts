import assert from "node:assert/strict";
import { test } from "node:test";

import { readXiaohongshuCounts } from "./read-xiaohongshu-counts";

test("reads the note's interactInfo", () => {
  const html = `window.__INITIAL_STATE__={"note":{"interactInfo":{"shareCount":"2,074","followed":false,"likedCount":"16.1K","collectedCount":"1,330","niceCount":"","commentCount":"582"}}}`;
  assert.deepEqual(readXiaohongshuCounts(html), {
    likes: 16_100,
    saves: 1330,
    comments: 582,
    shares: 2074,
  });
});

test("returns undefined for a login page", () => {
  assert.equal(readXiaohongshuCounts("<html>Log in</html>"), undefined);
});
