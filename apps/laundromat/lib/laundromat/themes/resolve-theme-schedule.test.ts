import assert from "node:assert/strict";
import { test } from "node:test";

import { parseThemeSchedule } from "./parse-theme-schedule";
import { parseThemeSchedulesBody } from "./parse-theme-schedules-body";
import { resolveThemeSchedule } from "./resolve-theme-schedule";
import type { ThemeSchedule } from "./theme-schedule";

function buildSchedule(options: Partial<ThemeSchedule> = {}): ThemeSchedule {
  return {
    id: "halloween",
    themeId: "halloween",
    startMonth: 10,
    startDay: 15,
    endMonth: 11,
    endDay: 1,
    timeZone: "UTC",
    priority: 0,
    ...options,
  };
}

function resolve(options: {
  date: string;
  schedules?: ThemeSchedule[];
  availableThemeIds?: string[];
}) {
  return resolveThemeSchedule({
    nowMs: Date.parse(options.date),
    schedules: options.schedules ?? [buildSchedule()],
    availableThemeIds: options.availableThemeIds ?? [
      "classic",
      "halloween",
      "christmas",
    ],
  });
}

test("annual periods include the start and exclude the end, down to a millisecond", () => {
  for (const year of [2026, 2027]) {
    assert.equal(
      resolve({ date: `${year}-10-14T23:59:59.999Z` }).themeId,
      "classic"
    );
    assert.equal(
      resolve({ date: `${year}-10-15T00:00:00.000Z` }).themeId,
      "halloween"
    );
    assert.equal(
      resolve({ date: `${year}-10-31T23:59:59.999Z` }).themeId,
      "halloween"
    );
    const ended = resolve({ date: `${year}-11-01T00:00:00.000Z` });
    assert.equal(ended.themeId, "classic");
    assert.equal(
      ended.nextChangeAtMs,
      Date.parse(`${year + 1}-10-15T00:00:00Z`)
    );
  }
});

test("December to January periods recur across years", () => {
  const schedules = [
    buildSchedule({
      themeId: "christmas",
      startMonth: 12,
      startDay: 15,
      endMonth: 1,
      endDay: 7,
    }),
  ];
  for (const date of ["2026-12-25T12:00:00Z", "2027-01-06T23:59:59Z"]) {
    const result = resolve({ date, schedules });
    assert.equal(result.themeId, "christmas");
    assert.equal(result.nextChangeAtMs, Date.parse("2027-01-07T00:00:00Z"));
  }
  assert.equal(
    resolve({ date: "2027-01-07T00:00:00Z", schedules }).themeId,
    "classic"
  );
});

test("schedule timezone controls midnight independently of the visitor timezone", () => {
  const schedules = [buildSchedule({ timeZone: "Asia/Singapore" })];
  assert.equal(
    resolve({ date: "2026-10-14T15:59:59Z", schedules }).themeId,
    "classic"
  );
  const active = resolve({ date: "2026-10-14T16:00:00Z", schedules });
  assert.equal(active.themeId, "halloween");
  assert.equal(active.nextChangeAtMs, Date.parse("2026-10-31T16:00:00Z"));
});

test("next boundary observes DST changes and fractional timezone offsets", () => {
  const schedules = [
    buildSchedule({
      startMonth: 3,
      startDay: 7,
      endMonth: 3,
      endDay: 10,
      timeZone: "America/New_York",
    }),
  ];
  assert.equal(
    resolve({ date: "2026-03-07T05:00:00Z", schedules }).nextChangeAtMs,
    Date.parse("2026-03-10T04:00:00Z")
  );
  const fractional = [buildSchedule({ timeZone: "Asia/Kathmandu" })];
  assert.equal(
    resolve({ date: "2026-10-14T00:00:00Z", schedules: fractional })
      .nextChangeAtMs,
    Date.parse("2026-10-14T18:15:00Z")
  );
});

test("overlaps choose priority then stable ID regardless of row order", () => {
  const low = buildSchedule({ id: "a", themeId: "christmas", priority: 1 });
  const high = buildSchedule({ id: "b", priority: 2 });
  assert.equal(
    resolve({ date: "2026-10-31T00:00:00Z", schedules: [low, high] }).themeId,
    "halloween"
  );
  const tie = { ...high, priority: 1 };
  for (const schedules of [
    [low, tie],
    [tie, low],
  ]) {
    assert.equal(
      resolve({ date: "2026-10-31T00:00:00Z", schedules }).themeId,
      "christmas"
    );
  }
});

test("unsupported themes cannot displace a supported schedule or create a transition", () => {
  const schedules = [
    buildSchedule({ themeId: "future", priority: 100 }),
    buildSchedule(),
  ];
  assert.equal(
    resolve({ date: "2026-10-31T00:00:00Z", schedules }).themeId,
    "halloween"
  );
  assert.deepEqual(
    resolve({
      date: "2026-10-31T00:00:00Z",
      schedules,
      availableThemeIds: ["classic"],
    }),
    { themeId: "classic", nextChangeAtMs: undefined }
  );
  assert.deepEqual(resolve({ date: "2026-10-31T00:00:00Z", schedules: [] }), {
    themeId: "classic",
    nextChangeAtMs: undefined,
  });
});

test("invalid dates, empty periods, timezones and payloads are rejected", () => {
  for (const value of [
    null,
    {},
    buildSchedule({ startMonth: 13 }),
    buildSchedule({ startDay: 0 }),
    buildSchedule({ startMonth: 2, startDay: 29 }),
    buildSchedule({ endMonth: 4, endDay: 31 }),
    buildSchedule({ endMonth: 10, endDay: 15 }),
    buildSchedule({ timeZone: "not-a-zone" }),
    buildSchedule({ priority: NaN }),
  ]) {
    assert.equal(parseThemeSchedule(value), undefined);
  }
  assert.deepEqual(parseThemeSchedule(buildSchedule()), buildSchedule());
  assert.equal(
    parseThemeSchedulesBody({ nowMs: NaN, schedules: [] }),
    undefined
  );
  assert.equal(parseThemeSchedulesBody({ nowMs: 0, schedules: {} }), undefined);
  assert.deepEqual(
    parseThemeSchedulesBody({ nowMs: 0, schedules: [buildSchedule(), {}] }),
    { nowMs: 0, schedules: [buildSchedule()] }
  );
});

test("dated schedules survive the API round trip and expire without recurring", () => {
  const schedule = buildSchedule({
    startYear: 2027,
    startMonth: 2,
    startDay: 5,
    endMonth: 2,
    endDay: 21,
  });
  const from = Date.UTC(2027, 1, 5);
  const until = Date.UTC(2027, 1, 21);
  for (const [nowMs, themeId, nextChangeAtMs] of [
    [Date.UTC(2026, 1, 6), "classic", from],
    [from - 1, "classic", from],
    [from, "halloween", until],
    [until - 1, "halloween", until],
    [until, "classic", undefined],
    [Date.UTC(2028, 1, 6), "classic", undefined],
  ] as const) {
    const body = parseThemeSchedulesBody({ nowMs, schedules: [schedule] });
    assert.ok(body);
    assert.deepEqual(
      resolveThemeSchedule({ ...body, availableThemeIds: ["halloween"] }),
      { themeId, nextChangeAtMs }
    );
  }
});

test("a dated period can end in the following local year", () => {
  const schedules = [
    buildSchedule({
      startYear: 2026,
      endMonth: 1,
      endDay: 2,
      timeZone: "Asia/Kuala_Lumpur",
    }),
  ];
  assert.deepEqual(resolve({ schedules, date: "2027-01-01T15:59:59.999Z" }), {
    themeId: "halloween",
    nextChangeAtMs: Date.parse("2027-01-01T16:00:00Z"),
  });
});

test("invalid years cannot turn a dated event into an annual one", () => {
  for (const startYear of [null, "2027", 2027.5, 999, 10000])
    assert.equal(
      parseThemeSchedule({ ...buildSchedule(), startYear }),
      undefined
    );
});

test("Chinese New Year cannot repeat when an older server omits the year", () => {
  const annual = buildSchedule({ themeId: "chinese-new-year" });
  assert.equal(parseThemeSchedule(annual), undefined);
  const dated = { ...annual, startYear: 2027 };
  assert.deepEqual(parseThemeSchedule(dated), dated);
});
