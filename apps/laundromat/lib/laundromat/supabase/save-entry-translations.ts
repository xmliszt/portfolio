import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Save `translations` into `locale`, keeping any translation of the same entry and locale that is already saved. */
export async function saveEntryTranslations(options: {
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
    entry_id: translation.entryId,
    locale: options.locale,
    body: translation.body ?? null,
    source_language: translation.sourceLanguage,
  }));
  await client`
    insert into laundro_cafe.entry_translations
    ${client(rows, "entry_id", "locale", "body", "source_language")}
    on conflict (entry_id, locale) do nothing
  `;
}
