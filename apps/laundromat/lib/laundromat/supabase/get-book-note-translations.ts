import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Fetch the saved translations into `locale` of the notes in `noteIds`; notes never translated into `locale` are left out. */
export async function getBookNoteTranslations(options: {
  client: LaundromatSql;
  noteIds: number[];
  locale: string;
}) {
  const rows = await options.client<
    { note_id: number; body: string | null; source_language: string }[]
  >`
    select pg_catalog.to_jsonb(note_id) as note_id, body, source_language
    from laundro_cafe.book_note_translations
    where locale = ${options.locale}
      and note_id in ${options.client(options.noteIds)}
  `;
  return [...rows];
}
