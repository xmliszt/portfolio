import "server-only";

import { setTimeout } from "node:timers/promises";

import { getLaundromatDatabase } from "@/lib/laundromat/supabase/get-laundromat-database";

import { parseThemeSchedule } from "./parse-theme-schedule";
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
      const rows = await transaction<
        {
          id: string;
          theme_id: string;
          start_year: number | null;
          start_month: number;
          start_day: number;
          end_month: number;
          end_day: number;
          time_zone: string;
          priority: number;
        }[]
      >`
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
      const schedule = parseThemeSchedule({
        id: row.id,
        themeId: row.theme_id,
        startYear: row.start_year ?? undefined,
        startMonth: row.start_month,
        startDay: row.start_day,
        endMonth: row.end_month,
        endDay: row.end_day,
        timeZone: row.time_zone,
        priority: row.priority,
      });
      return schedule === undefined ? [] : [schedule];
    });
  } catch {
    return [];
  } finally {
    timer.abort();
  }
}
