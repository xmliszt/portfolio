import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Record a report of book note `noteId` by a visitor, ignoring repeat reports of the same note by the same visitor. */
export async function reportBookNote(options: {
  client: LaundromatSql;
  noteId: number;
  visitorId: string;
  reason: string | undefined;
}) {
  await options.client`
    insert into laundro_cafe.book_note_reports (note_id, visitor_id, reason)
    values (${options.noteId}, ${options.visitorId}, ${options.reason ?? null})
    on conflict (note_id, visitor_id) do nothing
  `;
}
