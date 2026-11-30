import uniq from "lodash/uniq.js";

import type { CatalogueSource } from "@/lib/laundromat/bookshelf/catalogue-book";
import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

import type { Book } from "./bookshelf-types";

/** Fetch the shelf books, visible or not, that came from the catalogue records in `records`. */
export async function findBooksBySourceIds(options: {
  client: LaundromatSql;
  records: { source: CatalogueSource; sourceId: string }[];
}) {
  if (options.records.length === 0) return [];
  const rows = await options.client<
    Pick<
      Book,
      "id" | "source" | "source_id" | "vote_count" | "visible_note_count"
    >[]
  >`
    select pg_catalog.to_jsonb(id) as id, source, source_id, vote_count, visible_note_count
    from laundro_cafe.books
    where source in ${options.client(uniq(options.records.map((record) => record.source)))}
      and source_id in ${options.client(options.records.map((record) => record.sourceId))}
  `;
  return rows.filter((row) =>
    options.records.some(
      (record) =>
        record.source === row.source && record.sourceId === row.source_id
    )
  );
}
