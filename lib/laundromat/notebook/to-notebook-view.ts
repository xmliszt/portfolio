import lodash from "lodash";

import type {
  Notebook,
  NotebookEntry,
} from "@/lib/laundromat/supabase/notebook-types";

import {
  getNotebookRedactions,
  type NotebookRowSpan,
} from "./get-notebook-redactions";
import {
  type NotebookEntryView,
  toNotebookEntryView,
} from "./to-notebook-entry-view";

export type NotebookView = {
  number: number;
  pageCount: number;
  linesPerPage: number;
  linesUsed: number;
  startedAt: string;
  filledAt: string | null;
  entries: NotebookEntryView[];
  hiddenEntryIds: number[];
  redactions: NotebookRowSpan[];
};

type NotebookRows = { notebook: Notebook; entries: NotebookEntry[] };

function getEntryRows(entry: NotebookEntry): NotebookRowSpan {
  return {
    page: entry.page,
    row: entry.line_start - 1,
    rowCount: entry.line_count,
  };
}

export function toNotebookView(options: NotebookRows): NotebookView {
  const { entries, notebook } = options;
  const [visibleEntries, hiddenEntries] = lodash.partition(
    entries,
    (entry) => entry.hidden_at === null
  );
  const linesPerPage = notebook.lines_per_page;
  const visible = visibleEntries.map(getEntryRows);
  const linesUsed =
    notebook.filled_at === null
      ? visible.reduce(
          (end, { page, row, rowCount }) =>
            Math.max(end, (page - 1) * linesPerPage + row + rowCount),
          0
        )
      : notebook.lines_used;
  return {
    number: notebook.number,
    pageCount: notebook.page_count,
    linesPerPage,
    linesUsed,
    startedAt: notebook.started_at,
    filledAt: notebook.filled_at,
    entries: visibleEntries.map(toNotebookEntryView),
    hiddenEntryIds: hiddenEntries.map((entry) => entry.id),
    redactions: getNotebookRedactions({
      linesPerPage,
      linesUsed,
      visible,
      hidden: hiddenEntries.map(getEntryRows),
    }),
  };
}
