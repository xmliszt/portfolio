import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

import type { BookNote } from "./bookshelf-types";

/** Fetch the newest `limit` notes of book `bookId` that are not hidden, newest first. */
export async function listVisibleBookNotes(options: {
  client: LaundromatSql;
  bookId: number;
  limit: number;
}) {
  const rows = await options.client<
    Pick<BookNote, "id" | "book_id" | "body" | "sign_off" | "created_at">[]
  >`
    select pg_catalog.to_jsonb(id) as id, pg_catalog.to_jsonb(book_id) as book_id,
           body, sign_off, pg_catalog.to_jsonb(created_at) as created_at
    from laundro_cafe.book_notes as note
    where hidden_at is null and book_id = ${options.bookId}
    order by note.created_at desc, note.id desc
    limit ${options.limit}
  `;
  return [...rows];
}
