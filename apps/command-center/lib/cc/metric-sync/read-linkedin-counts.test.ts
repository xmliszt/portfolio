import assert from "node:assert/strict";
import { test } from "node:test";

import { readLinkedinCounts } from "./read-linkedin-counts";

test("reads the post's reactions and comments, not a comment's likes", () => {
  const html = `<script>{"interactionStatistic":{"userInteractionCount":33}}</script>
<a aria-label="4,071 Reactions" data-num-reactions="4071"></a>
<a data-num-comments="359">359 Comments</a>`;
  assert.deepEqual(readLinkedinCounts(html), { likes: 4071, comments: 359 });
});

test("returns undefined for a page without counts", () => {
  assert.equal(readLinkedinCounts("<html>Sign in</html>"), undefined);
});
