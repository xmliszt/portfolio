import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Fetch every filled notebook in cover-number order, each with its number of entries. */
export async function getFilledNotebooks(client: LaundromatSql) {
  const rows = await client<
    {
      number: number;
      startedAt: string;
      filledAt: string;
      entryCount: number;
    }[]
  >`
    select notebook.number,
           pg_catalog.to_jsonb(notebook.started_at) as "startedAt",
           pg_catalog.to_jsonb(notebook.filled_at) as "filledAt",
           pg_catalog.to_jsonb((
             select count(entry.id)
             from laundro_cafe.notebook_entries as entry
             where entry.notebook_id = notebook.id
           )) as "entryCount"
    from laundro_cafe.notebooks as notebook
    where notebook.filled_at is not null
    order by notebook.number
  `;
  return [...rows];
}
