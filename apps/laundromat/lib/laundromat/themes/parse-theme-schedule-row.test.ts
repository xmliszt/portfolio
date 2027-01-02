import assert from "node:assert/strict";
import { test } from "node:test";

import { parseThemeScheduleRow } from "./parse-theme-schedule-row";
test("only rows with a null start year repeat annually", () => {
  const row = {
    id: "winter",
    theme_id: "christmas",
    start_month: 12,
    start_day: 1,
    end_month: 1,
    end_day: 7,
    priority: 10,
    time_zone: "UTC",
  };
  const annual = {
    id: "winter",
    themeId: "christmas",
    startMonth: 12,
    startDay: 1,
    endMonth: 1,
    endDay: 7,
    priority: 10,
    timeZone: "UTC",
  };
  assert.deepEqual(parseThemeScheduleRow({ ...row, start_year: null }), annual);
  assert.deepEqual(parseThemeScheduleRow({ ...row, start_year: 2027 }), {
    ...annual,
    startYear: 2027,
  });
});
