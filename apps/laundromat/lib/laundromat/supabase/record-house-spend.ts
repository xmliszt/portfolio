import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Record a spend into `machineId` that belongs to no tip, keeping the first record when `attempt` is repeated; throws on a database error. */
export async function recordHouseSpend(options: {
  client: LaundromatSql;
  attempt: string;
  machineId: string;
}) {
  await options.client`
    insert into laundro_cafe.tip_spends (attempt, tip_number, machine_id)
    values (${options.attempt}::uuid, null, ${options.machineId})
    on conflict (attempt) do nothing
  `;
}
