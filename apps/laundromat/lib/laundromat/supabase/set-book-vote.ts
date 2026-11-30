import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Give book `bookId` the visitor's ♥ when `loved` is `true` or take it back when `false`, and return the book's new ♥ count; `undefined` when the book does not exist. */
export async function setBookVote(options: {
  client: LaundromatSql;
  bookId: number;
  visitorId: string;
  loved: boolean;
}) {
  const { client, bookId, visitorId } = options;
  try {
    if (options.loved) {
      await client`
        insert into laundro_cafe.book_votes (book_id, visitor_id)
        values (${bookId}, ${visitorId})
        on conflict (book_id, visitor_id) do nothing
      `;
    } else {
      await client`
        delete from laundro_cafe.book_votes
        where book_id = ${bookId} and visitor_id = ${visitorId}
      `;
    }
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "23503")
      return undefined;
    throw error;
  }
  const [row] = await client<{ vote_count: number }[]>`
    select vote_count
    from laundro_cafe.books
    where id = ${bookId}
  `;
  return row?.vote_count;
}
