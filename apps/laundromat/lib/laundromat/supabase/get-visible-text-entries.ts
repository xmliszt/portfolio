import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Fetch the `id` and `body` of the text entries in `entryIds` that are not hidden; doodles and hidden entries are left out. */
export async function getVisibleTextEntries(options: {
  client: LaundromatSql;
  entryIds: number[];
}) {
  const rows = await options.client<{ id: number; body: string }[]>`
    select pg_catalog.to_jsonb(id) as id, body
    from laundro_cafe.notebook_entries
    where hidden_at is null and kind = 'text'
      and id in ${options.client(options.entryIds)}
  `;
  return [...rows];
}
