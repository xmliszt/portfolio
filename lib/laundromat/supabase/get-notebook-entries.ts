import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import lodash from "lodash";

import type {
  LaundromatDatabase,
  Notebook,
  NotebookEntry,
} from "@/lib/laundromat/supabase/notebook-types";

type GetNotebookEntriesOptions = {
  client: SupabaseClient<LaundromatDatabase>;
  notebook: Pick<Notebook, "id" | "lines_per_page">;
  fromPage: number;
  toPage: number;
};

async function refreshVisibility(options: {
  client: SupabaseClient<LaundromatDatabase>;
  entries: NotebookEntry[];
}) {
  const visibleIds = options.entries.flatMap((entry) =>
    entry.hidden_at === null ? [entry.id] : []
  );
  const updates = await Promise.all(
    lodash.chunk(visibleIds, 200).map(async (ids) => {
      const { data, error } = await options.client
        .from("notebook_entries")
        .select("id, hidden_at")
        .in("id", ids);
      if (error) throw error;
      return data;
    })
  );
  const visibilityById = lodash.keyBy(updates.flat(), "id");
  return options.entries.flatMap((entry) => {
    if (entry.hidden_at !== null) return [entry];
    const visibility = visibilityById[entry.id];
    return visibility === undefined
      ? []
      : [{ ...entry, hidden_at: visibility.hidden_at }];
  });
}

export async function getNotebookEntries(options: GetNotebookEntriesOptions) {
  const linesPerPage = options.notebook.lines_per_page;
  const pagesAnEntryCanSpan = 3;
  const pageSize = 500;
  const entries: NotebookEntry[] = [];
  let afterId = 0;
  while (true) {
    const { data, error } = await options.client
      .from("notebook_entries")
      .select("*")
      .eq("notebook_id", options.notebook.id)
      .gte("page", options.fromPage - (pagesAnEntryCanSpan - 1))
      .lte("page", options.toPage)
      .gt("id", afterId)
      .order("id")
      .limit(pageSize);
    if (error) throw error;
    entries.push(...data);
    const lastEntry = data.at(-1);
    if (lastEntry === undefined || data.length < pageSize) break;
    afterId = lastEntry.id;
  }

  const firstLine = (options.fromPage - 1) * linesPerPage;
  const current =
    afterId === 0
      ? entries
      : await refreshVisibility({ client: options.client, entries });

  return lodash.sortBy(
    current.filter(
      (entry) =>
        (entry.page - 1) * linesPerPage +
          entry.line_start -
          1 +
          entry.line_count >
        firstLine
    ),
    ["page", "line_start"]
  );
}
