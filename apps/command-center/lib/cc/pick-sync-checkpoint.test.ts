import assert from "node:assert/strict";
import { test } from "node:test";

import { pickSyncCheckpoint } from "./pick-sync-checkpoint";

const now = new Date("2026-11-10T02:20:00Z");

function hoursBefore(hours: number) {
  return new Date(now.getTime() - hours * 3_600_000);
}

test("picks 1h from 1 to 3 hours after posting", () => {
  for (const hours of [1, 2, 2.9]) {
    assert.equal(
      pickSyncCheckpoint({ postedAt: hoursBefore(hours), now, existing: [] }),
      "1h",
      `${hours} h`
    );
  }
});

test("picks 24h from 24 to 48 hours after posting", () => {
  for (const hours of [24, 30, 48]) {
    assert.equal(
      pickSyncCheckpoint({ postedAt: hoursBefore(hours), now, existing: [] }),
      "24h",
      `${hours} h`
    );
  }
});

test("picks 7d from 7 to 8 days after posting", () => {
  for (const hours of [168, 180, 192]) {
    assert.equal(
      pickSyncCheckpoint({ postedAt: hoursBefore(hours), now, existing: [] }),
      "7d",
      `${hours} h`
    );
  }
});

test("picks extra outside the windows up to 30 days", () => {
  for (const hours of [3, 20, 49, 100, 160, 200, 720]) {
    assert.equal(
      pickSyncCheckpoint({ postedAt: hoursBefore(hours), now, existing: [] }),
      "extra",
      `${hours} h`
    );
  }
});

test("skips posts under 1 hour or over 30 days old", () => {
  for (const hours of [0.5, 721]) {
    assert.equal(
      pickSyncCheckpoint({ postedAt: hoursBefore(hours), now, existing: [] }),
      undefined,
      `${hours} h`
    );
  }
});

test("skips a window checkpoint that already has a row", () => {
  assert.equal(
    pickSyncCheckpoint({
      postedAt: hoursBefore(30),
      now,
      existing: [{ checkpoint: "24h", capturedAt: hoursBefore(5) }],
    }),
    undefined
  );
  assert.equal(
    pickSyncCheckpoint({
      postedAt: hoursBefore(170),
      now,
      existing: [{ checkpoint: "7d", capturedAt: hoursBefore(1) }],
    }),
    undefined
  );
});

test("allows one extra per SGT day", () => {
  const postedAt = hoursBefore(100);
  assert.equal(
    pickSyncCheckpoint({
      postedAt,
      now,
      existing: [
        { checkpoint: "extra", capturedAt: new Date("2026-11-09T17:00:00Z") },
      ],
    }),
    undefined
  );
  assert.equal(
    pickSyncCheckpoint({
      postedAt,
      now,
      existing: [
        { checkpoint: "extra", capturedAt: new Date("2026-11-09T15:00:00Z") },
      ],
    }),
    "extra"
  );
});

test("skips a post dated in the future", () => {
  assert.equal(
    pickSyncCheckpoint({ postedAt: hoursBefore(-1), now, existing: [] }),
    undefined
  );
});
