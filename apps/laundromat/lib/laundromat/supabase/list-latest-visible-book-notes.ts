import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

import type { BookNote } from "./bookshelf-types";

/** Fetch the newest note that is not hidden of each book in `bookIds`; books without one are left out. */
export async function listLatestVisibleBookNotes(options: {
  client: LaundromatSql;
  bookIds: number[];
}) {
  if (options.bookIds.length === 0) return [];
  const rows = await options.client<{ note: BookNote }[]>`
    select pg_catalog.to_jsonb(note) as note
    from laundro_cafe.latest_visible_book_notes(array(
      select value::bigint
      from pg_catalog.jsonb_array_elements_text(${options.client.json(options.bookIds)})
    )) as note
  `;
  return rows.map(({ note }) => note);
}
