import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Return the number and date of every tip, oldest first; throws on a database error. */
export async function listJarCoins(options: { client: LaundromatSql }) {
  const rows = await options.client<{ number: number; createdAt: string }[]>`
    select number, pg_catalog.to_jsonb(created_at) as "createdAt"
    from laundro_cafe.tips
    order by number
  `;
  return [...rows];
}
