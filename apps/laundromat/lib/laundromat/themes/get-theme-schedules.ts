import "server-only";

import { setTimeout } from "node:timers/promises";

import { getLaundromatDatabase } from "@/lib/laundromat/supabase/get-laundromat-database";

import {
  parseThemeScheduleRow,
  type ThemeScheduleRow,
} from "./parse-theme-schedule-row";
import type { ThemeSchedule } from "./theme-schedule";

const THEME_SCHEDULE_TIMEOUT_MS = 3_000;

export async function getThemeSchedules(): Promise<ThemeSchedule[]> {
  const client = getLaundromatDatabase();
  if (client === undefined) return [];
  const timer = new AbortController();
  const deadlineMs = performance.now() + THEME_SCHEDULE_TIMEOUT_MS;
  try {
    const query = client.begin("read only", async (transaction) => {
      const timeoutMs = Math.floor(deadlineMs - performance.now());
      if (timeoutMs <= 0) return { rows: [] };
      await transaction`
        select pg_catalog.set_config('statement_timeout', ${`${timeoutMs}ms`}, true)
      `;
      if (timer.signal.aborted) return { rows: [] };
      const rows = await transaction<ThemeScheduleRow[]>`
        select id, theme_id, start_year, start_month, start_day, end_month, end_day, time_zone, priority
        from laundro_cafe.theme_schedules
        where enabled
      `;
      return { rows };
    });
    const { rows } = await Promise.race([
      query,
      setTimeout(
        THEME_SCHEDULE_TIMEOUT_MS,
        { rows: [] },
        { signal: timer.signal }
      ),
    ]);
    return rows.flatMap((row) => {
      const schedule = parseThemeScheduleRow(row);
      return schedule === undefined ? [] : [schedule];
    });
  } catch {
    return [];
  } finally {
    timer.abort();
  }
}
