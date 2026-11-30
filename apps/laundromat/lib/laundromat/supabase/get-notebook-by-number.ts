import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

import type { Notebook } from "./notebook-types";

type GetNotebookByNumberOptions = {
  client: LaundromatSql;
  number: number;
};

/** Fetch the notebook with cover number `number`, or `null` when there is none. */
export async function getNotebookByNumber(options: GetNotebookByNumberOptions) {
  const [row] = await options.client<{ notebook: Notebook }[]>`
    select pg_catalog.to_jsonb(notebook) as notebook
    from laundro_cafe.notebooks as notebook
    where number = ${options.number}
  `;
  return row?.notebook ?? null;
}
