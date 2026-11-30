import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

import type { Book } from "./bookshelf-types";

/** Fetch up to `limit` books that have a visible note, most ♥ first (newest first among equals) for `most_loved`, newest first for `newest`. */
export async function listShelfBooks(options: {
  client: LaundromatSql;
  order: "most_loved" | "newest";
  limit: number;
}) {
  const { client } = options;
  const order =
    options.order === "most_loved"
      ? client`vote_count desc, created_at desc`
      : client`created_at desc`;
  const rows = await client<{ book: Book }[]>`
    select pg_catalog.to_jsonb(book) as book
    from laundro_cafe.books as book
    where visible_note_count > 0
    order by ${order}
    limit ${options.limit}
  `;
  return rows.map(({ book }) => book);
}
