import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Fetch the `id` and `body` of the notes in `noteIds` that are not hidden. */
export async function getVisibleBookNotesById(options: {
  client: LaundromatSql;
  noteIds: number[];
}) {
  const rows = await options.client<{ id: number; body: string }[]>`
    select pg_catalog.to_jsonb(id) as id, body
    from laundro_cafe.book_notes
    where hidden_at is null
      and id in ${options.client(options.noteIds)}
  `;
  return [...rows];
}
