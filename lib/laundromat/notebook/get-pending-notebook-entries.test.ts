import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getPendingNotebookEntries,
  type PendingNotebookEntry,
} from "./get-pending-notebook-entries";

function buildPendingEntry(options: {
  id: number;
  notebookNumber: number;
}): PendingNotebookEntry {
  return {
    kind: "saved",
    notebookNumber: options.notebookNumber,
    entry: {
      id: options.id,
      page: 1,
      lineStart: 1,
      lineCount: 2,
      kind: "text",
      body: "Notebook fixture",
      signOff: null,
      script: "latin",
      createdAt: "2026-10-11T00:00:00Z",
    },
  };
}

test("a notebook refresh keeps newly saved entries only when absent from that notebook snapshot", () => {
  const saved = buildPendingEntry({ id: 1, notebookNumber: 2 });
  const hidden = buildPendingEntry({ id: 2, notebookNumber: 2 });
  const unconfirmed = buildPendingEntry({ id: 3, notebookNumber: 2 });
  const previousBook = buildPendingEntry({ id: 4, notebookNumber: 1 });
  const oldRemote = {
    ...buildPendingEntry({ id: 5, notebookNumber: 2 }),
    kind: "remote",
    observedDuringRequest: 3,
  } satisfies PendingNotebookEntry;
  const concurrentRemote = {
    ...buildPendingEntry({ id: 6, notebookNumber: 2 }),
    kind: "remote",
    observedDuringRequest: 4,
  } satisfies PendingNotebookEntry;
  const pending = getPendingNotebookEntries({
    notebook: {
      number: 2,
      pageCount: 48,
      linesPerPage: 24,
      linesUsed: 4,
      startedAt: "2026-10-11T00:00:00Z",
      filledAt: null,
      entries: [saved.entry],
      hiddenEntryIds: [2],
      redactions: [],
    },
    pending: [
      saved,
      hidden,
      unconfirmed,
      previousBook,
      oldRemote,
      concurrentRemote,
    ],
    completedRequest: 4,
  });
  assert.deepEqual(pending, [unconfirmed, concurrentRemote]);
});
