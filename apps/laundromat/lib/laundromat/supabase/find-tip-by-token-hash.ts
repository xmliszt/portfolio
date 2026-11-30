import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

import { getTokenUsage } from "@/lib/laundromat/tip/get-token-usage";

/** Return the coin whose token hash is `tokenHash` with its token's `uses`, how many are left and when it was last spent if it was, or `undefined` when no tip has it; throws on a database error. */
export async function findTipByTokenHash(options: {
  client: LaundromatSql;
  tokenHash: string;
}) {
  const [row] = await options.client<
    {
      number: number;
      created_at: string;
      uses: number;
      spent_ats: string[];
    }[]
  >`
    select tip.number, pg_catalog.to_jsonb(tip.created_at) as created_at, tip.uses,
           coalesce((
             select pg_catalog.jsonb_agg(spend.spent_at)
             from laundro_cafe.tip_spends as spend
             where spend.tip_number = tip.number
           ), '[]'::jsonb) as spent_ats
    from laundro_cafe.tips as tip
    where tip.token_hash = ${options.tokenHash}
  `;
  if (row === undefined) return undefined;
  return {
    number: row.number,
    createdAt: row.created_at,
    ...getTokenUsage({ uses: row.uses, spentAts: row.spent_ats }),
  };
}
