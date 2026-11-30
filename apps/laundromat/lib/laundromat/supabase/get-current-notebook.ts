import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

import type { Notebook } from "./notebook-types";

/**
 * Fetch the notebook that is still being written in, or `null` when there is none.
 */
export async function getCurrentNotebook(client: LaundromatSql) {
  const [row] = await client<{ notebook: Notebook }[]>`
    select pg_catalog.to_jsonb(notebook) as notebook
    from laundro_cafe.notebooks as notebook
    where filled_at is null
  `;
  return row?.notebook ?? null;
}
