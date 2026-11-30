import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Save `translations` into `locale`, keeping any translation of the same note and locale that is already saved. */
export async function saveBookNoteTranslations(options: {
  client: LaundromatSql;
  locale: string;
  translations: {
    entryId: number;
    body: string | undefined;
    sourceLanguage: string;
  }[];
}) {
  if (options.translations.length === 0) return;
  const { client } = options;
  const rows = options.translations.map((translation) => ({
    note_id: translation.entryId,
    locale: options.locale,
    body: translation.body ?? null,
    source_language: translation.sourceLanguage,
  }));
  await client`
    insert into laundro_cafe.book_note_translations
    ${client(rows, "note_id", "locale", "body", "source_language")}
    on conflict (note_id, locale) do nothing
  `;
}
