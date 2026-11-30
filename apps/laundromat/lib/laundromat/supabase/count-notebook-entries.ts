import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

type CountNotebookEntriesOptions = {
  client: LaundromatSql;
  notebookId: number;
};

/** Return how many entries notebook `notebookId` holds, hidden ones included. */
export async function countNotebookEntries(
  options: CountNotebookEntriesOptions
) {
  const [row] = await options.client<{ count: number }[]>`
    select pg_catalog.to_jsonb(count(id)) as count
    from laundro_cafe.notebook_entries
    where notebook_id = ${options.notebookId}
  `;
  return row?.count ?? 0;
}
