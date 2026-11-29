import { getLinesUsed } from "./get-lines-used";
import { getNotebookRedactions } from "./get-notebook-redactions";
import type { NotebookView } from "./to-notebook-view";

export function hideNotebookEntry(options: {
  notebook: NotebookView;
  entryId: number;
}): NotebookView {
  const { notebook, entryId } = options;
  if (notebook.hiddenEntryIds.includes(entryId)) return notebook;
  const hiddenEntryIds = [...notebook.hiddenEntryIds, entryId];
  const entry = notebook.entries.find((it) => it.id === entryId);
  if (entry === undefined) return { ...notebook, hiddenEntryIds };

  const entries = notebook.entries.filter((it) => it.id !== entryId);
  const linesUsed = getLinesUsed({
    linesUsed: notebook.filledAt === null ? 0 : notebook.linesUsed,
    linesPerPage: notebook.linesPerPage,
    entries,
  });
  const redactions = getNotebookRedactions({
    linesPerPage: notebook.linesPerPage,
    linesUsed,
    visible: entries.map(({ page, lineStart, lineCount }) => ({
      page,
      row: lineStart - 1,
      rowCount: lineCount,
    })),
    hidden: [
      ...notebook.redactions,
      { page: entry.page, row: entry.lineStart - 1, rowCount: entry.lineCount },
    ],
  });
  return { ...notebook, entries, hiddenEntryIds, linesUsed, redactions };
}
