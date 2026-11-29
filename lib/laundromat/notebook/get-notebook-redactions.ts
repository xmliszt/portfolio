import { getLinePosition } from "./get-line-position";

export type NotebookRowSpan = { page: number; row: number; rowCount: number };

export function getNotebookRedactions(options: {
  linesPerPage: number;
  linesUsed: number;
  visible: NotebookRowSpan[];
  hidden: NotebookRowSpan[];
}) {
  const { linesPerPage, linesUsed } = options;
  if (options.hidden.length === 0) return [];

  const hidden = new Uint8Array(linesUsed);
  for (const { page, row, rowCount } of options.hidden) {
    const start = (page - 1) * linesPerPage + row;
    hidden.fill(1, start, start + rowCount);
  }
  for (const { page, row, rowCount } of options.visible) {
    const start = (page - 1) * linesPerPage + row;
    hidden.fill(0, start, start + rowCount);
  }

  const redactions: NotebookRowSpan[] = [];
  hidden.forEach((isHidden, lineIndex) => {
    if (!isHidden) return;
    const { page, row } = getLinePosition({ lineIndex, linesPerPage });
    const previous = redactions.at(-1);
    if (previous?.page === page && previous.row + previous.rowCount === row) {
      previous.rowCount += 1;
      return;
    }
    redactions.push({ page, row, rowCount: 1 });
  });
  return redactions;
}
