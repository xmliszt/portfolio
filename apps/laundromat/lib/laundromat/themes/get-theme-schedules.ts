import "server-only";

import { setTimeout } from "node:timers/promises";

import { getLaundromatDatabase } from "@/lib/laundromat/supabase/get-laundromat-database";

import { parseThemeSchedule } from "./parse-theme-schedule";
import type { ThemeSchedule } from "./theme-schedule";

export async function getThemeSchedules(): Promise<ThemeSchedule[]> {
  const client = getLaundromatDatabase();
  if (client === undefined) return [];
  const timer = new AbortController();
  try {
    const query = client<
      {
        id: string;
        theme_id: string;
        start_month: number;
        start_day: number;
        end_month: number;
        end_day: number;
        time_zone: string;
        priority: number;
      }[]
    >`
      select id, theme_id, start_month, start_day, end_month, end_day, time_zone, priority
      from laundro_cafe.theme_schedules
      where enabled
    `;
    const data = await Promise.race([
      query,
      setTimeout(3_000, [], { signal: timer.signal }),
    ]);
    return data.flatMap((row) => {
      const schedule = parseThemeSchedule({
        id: row.id,
        themeId: row.theme_id,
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
