import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

/** Fetch the saved translations into `locale` of the entries in `entryIds`; entries never translated into `locale` are left out. */
export async function getEntryTranslations(options: {
  client: LaundromatSql;
  entryIds: number[];
  locale: string;
}) {
  const rows = await options.client<
    { entry_id: number; body: string | null; source_language: string }[]
  >`
    select pg_catalog.to_jsonb(entry_id) as entry_id, body, source_language
    from laundro_cafe.entry_translations
    where locale = ${options.locale}
      and entry_id in ${options.client(options.entryIds)}
  `;
  return [...rows];
}
