import assert from "node:assert/strict";
import { test } from "node:test";

import { readInstagramCounts } from "./read-instagram-counts";

test("reads likes and comments from og:description", () => {
  const html = `<meta property="og:description" content="213K likes, 6,252 comments - instagram on December 2, 2026: &quot;yes&quot;" />`;
  assert.deepEqual(readInstagramCounts(html), {
    likes: 213_000,
    comments: 6252,
  });
});

test("returns undefined for a page without post counts", () => {
  assert.equal(
    readInstagramCounts(
      `<meta property="og:description" content="684M Followers, 182 Following" />`
    ),
    undefined
  );
  assert.equal(readInstagramCounts("<html></html>"), undefined);
});
