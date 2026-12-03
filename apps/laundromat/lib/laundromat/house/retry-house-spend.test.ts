import assert from "node:assert/strict";
import { test } from "node:test";

import { retryHouseSpend } from "./retry-house-spend";

function buildSpend(options: { answers: (boolean | Error)[] }) {
  const calls: number[] = [];
  const waits: number[] = [];
  return {
    calls,
    waits,
    spend: async () => {
      const answer = options.answers.at(calls.length);
      calls.push(calls.length);
      if (answer === undefined || answer instanceof Error) {
        throw answer ?? new Error("offline");
      }
      return answer;
    },
    wait: async (ms: number) => {
      waits.push(ms);
    },
  };
}

test("returns the first answer without retrying", async () => {
  const fixture = buildSpend({ answers: [true] });
  assert.equal(await retryHouseSpend({ ...fixture, retryMs: [10, 20] }), true);
  assert.equal(fixture.calls.length, 1);
});

test("stops at a refusal", async () => {
  const fixture = buildSpend({ answers: [new Error("offline"), false, true] });
  assert.equal(await retryHouseSpend({ ...fixture, retryMs: [10, 20] }), false);
  assert.deepEqual(fixture.waits, [10]);
});

test("gives up after one call per retry plus the first", async () => {
  const fixture = buildSpend({ answers: [] });
  assert.equal(
    await retryHouseSpend({ ...fixture, retryMs: [10, 20] }),
    undefined
  );
  assert.equal(fixture.calls.length, 3);
  assert.deepEqual(fixture.waits, [10, 20]);
});
