import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Return the ids of the books in `bookIds` that `visitorId` has given a ♥. */
export async function listVisitorBookVotes(options: {
  client: LaundromatSql;
  visitorId: string;
  bookIds: number[];
}) {
  if (options.bookIds.length === 0) return [];
  const rows = await options.client<{ book_id: number }[]>`
    select pg_catalog.to_jsonb(book_id) as book_id
    from laundro_cafe.book_votes
    where visitor_id = ${options.visitorId}
      and book_id in ${options.client(options.bookIds)}
  `;
  return rows.map(({ book_id }) => book_id);
}
