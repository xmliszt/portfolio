import assert from "node:assert/strict";
import { test } from "node:test";

import { parseMetricCount } from "./parse-metric-count";

test("reads plain, grouped and suffixed counts", () => {
  assert.equal(parseMetricCount("582"), 582);
  assert.equal(parseMetricCount("2,074"), 2074);
  assert.equal(parseMetricCount("16.1K"), 16_100);
  assert.equal(parseMetricCount("1.2万"), 12_000);
  assert.equal(parseMetricCount("#3"), 3);
});

test("returns undefined for text that is not a count", () => {
  assert.equal(parseMetricCount(""), undefined);
  assert.equal(parseMetricCount("Like"), undefined);
  assert.equal(parseMetricCount("9999999999"), undefined);
});
