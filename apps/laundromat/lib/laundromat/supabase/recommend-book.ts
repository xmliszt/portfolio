import "server-only";

import type { BookSource } from "@/lib/laundromat/bookshelf/catalogue-book";
import {
  isRecommendBookRejection,
  type RecommendBookRejection,
} from "@/lib/laundromat/supabase/bookshelf-types";
import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

type RecommendBookResult =
  | { kind: "placed"; bookId: number; noteId: number; isNewBook: boolean }
  | { kind: "rejected"; reason: RecommendBookRejection };

/**
 * Put `book` on the shelf with the visitor's note through `recommend_book`, or add the note to the book already there from the same catalogue record.
 * Returns `rejected` with the database's reason for validation and rate-limit failures; throws on any other error.
 */
export async function recommendBook(options: {
  client: LaundromatSql;
  visitorId: string;
  book: {
    source: BookSource;
    sourceId: string | undefined;
    title: string;
    subtitle: string | undefined;
    authors: string;
    year: number | undefined;
    language: string | undefined;
    coverRef: string | undefined;
  };
  body: string;
  signOff: string | undefined;
}): Promise<RecommendBookResult> {
  const { book } = options;
  try {
    const [row] = await options.client<
      {
        book_id: number;
        note_id: number;
        is_new_book: boolean;
      }[]
    >`
      select pg_catalog.to_jsonb(book_id) as book_id,
             pg_catalog.to_jsonb(note_id) as note_id, is_new_book
      from laundro_cafe.recommend_book(
        ${options.visitorId}::uuid, ${book.source}::text, ${book.sourceId ?? ""}::text,
        ${book.title}::text, ${book.subtitle ?? ""}::text, ${book.authors}::text,
        ${book.year ?? 0}::integer, ${book.language ?? ""}::text, ${book.coverRef ?? ""}::text,
        ${options.body}::text, ${options.signOff ?? ""}::text
      )
    `;
    if (row === undefined) throw new Error("recommend_book returned no row");
    return {
      kind: "placed",
      bookId: row.book_id,
      noteId: row.note_id,
      isNewBook: row.is_new_book,
    };
  } catch (error) {
    if (error instanceof Error && isRecommendBookRejection(error.message)) {
      return { kind: "rejected", reason: error.message };
    }
    throw error;
  }
}
