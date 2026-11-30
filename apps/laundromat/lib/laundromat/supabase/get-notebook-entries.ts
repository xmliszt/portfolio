import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";
import type {
  Notebook,
  NotebookEntry,
} from "@/lib/laundromat/supabase/notebook-types";

type GetNotebookEntriesOptions = {
  client: LaundromatSql;
  notebook: Pick<Notebook, "id" | "lines_per_page">;
  fromPage: number;
  toPage: number;
};

export async function getNotebookEntries(options: GetNotebookEntriesOptions) {
  const linesPerPage = options.notebook.lines_per_page;
  const pagesAnEntryCanSpan = 3;
  const firstLine = (options.fromPage - 1) * linesPerPage;
  const rows = await options.client<{ entry: NotebookEntry }[]>`
    select pg_catalog.to_jsonb(entry) as entry
    from laundro_cafe.notebook_entries as entry
    where notebook_id = ${options.notebook.id}
      and page between ${options.fromPage - (pagesAnEntryCanSpan - 1)} and ${options.toPage}
      and (page - 1) * ${linesPerPage}::integer + line_start - 1 + line_count > ${firstLine}
    order by page, line_start, id
  `;
  return rows.map(({ entry }) => entry);
}
