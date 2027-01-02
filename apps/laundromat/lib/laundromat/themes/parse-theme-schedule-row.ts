import type { Tables } from "@/lib/laundromat/supabase/__generated__/types";

import { parseThemeSchedule } from "./parse-theme-schedule";
export type ThemeScheduleRow = Omit<
  Tables<{ schema: "laundro_cafe" }, "theme_schedules">,
  "enabled"
>;
export function parseThemeScheduleRow(row: ThemeScheduleRow) {
  return parseThemeSchedule({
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
}
