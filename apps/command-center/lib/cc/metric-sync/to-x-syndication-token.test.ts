import assert from "node:assert/strict";
import { test } from "node:test";

import { toXSyndicationToken } from "./to-x-syndication-token";

test("computes the embed token for a post id", () => {
  assert.equal(toXSyndicationToken("1585341984679469056"), "3uchycv2wqc");
});
