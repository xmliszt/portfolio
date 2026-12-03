import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Return the attempt, machine and spend time of every spend in `tip_spends` by one of `attempts` into a machine since `since`; throws on a database error. */
export async function listGoldenSpends(options: {
  client: LaundromatSql;
  attempts: string[];
  since: Date;
}) {
  const rows = await options.client<
    { attempt: string; machineId: string; spentAt: string }[]
  >`
    select attempt, machine_id as "machineId", pg_catalog.to_jsonb(spent_at) as "spentAt"
    from laundro_cafe.tip_spends
    where attempt in ${options.client(options.attempts)}
      and spent_at >= ${options.since.toISOString()}::timestamptz
      and machine_id is not null
  `;
  return [...rows];
}
