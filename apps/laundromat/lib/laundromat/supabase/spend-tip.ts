import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Spend the tip whose token hash is `tokenHash` into `machineId` through `spend_tip`, which only spends a tip with uses left and treats a repeat of the same `attempt` as the same spend; returns `spent` with the spend time and the uses the token has left, `already-spent` with its last spend time when none are left, or `unknown`, and throws on a database error. */
export async function spendTip(options: {
  client: LaundromatSql;
  tokenHash: string;
  attempt: string;
  machineId: string;
}) {
  const [row] = await options.client<
    {
      outcome: string;
      spent_at: string | null;
      uses_left: number | null;
    }[]
  >`
    select outcome, pg_catalog.to_jsonb(spent_at) as spent_at, uses_left
    from laundro_cafe.spend_tip(
      ${options.tokenHash}::text, ${options.attempt}::uuid, ${options.machineId}::text
    )
  `;
  if (row?.spent_at && row.outcome === "spent" && row.uses_left !== null) {
    return {
      kind: "spent",
      spentAt: row.spent_at,
      usesLeft: row.uses_left,
    } as const;
  }
  if (row?.spent_at && row.outcome === "already-spent") {
    return { kind: "already-spent", spentAt: row.spent_at } as const;
  }
  return { kind: "unknown" } as const;
}
