import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  Notebook,
  NotebookEntry,
} from "@/lib/laundromat/supabase/notebook-types";

import { hideNotebookEntry } from "./hide-notebook-entry";
import { toNotebookView } from "./to-notebook-view";

const notebook: Notebook = {
  id: 1,
  number: 1,
  page_count: 3,
  lines_per_page: 6,
  lines_used: 10,
  started_at: "2026-10-11T00:00:00Z",
  filled_at: "2026-10-14T00:00:00Z",
};

function buildEntry(overrides: Partial<NotebookEntry>): NotebookEntry {
  return {
    body: "Hello from the laundromat",
    created_at: "2026-10-11T00:00:00Z",
    drawing: null,
    hidden_at: null,
    id: 1,
    kind: "text",
    line_count: 2,
    line_start: 1,
    notebook_id: notebook.id,
    page: 1,
    report_count: 0,
    script: "latin",
    sign_off: null,
    ...overrides,
  };
}

test("a hidden entry serializes its ID and page space without content or author details", () => {
  const hidden = buildEntry({
    id: 2,
    line_start: 3,
    line_count: 3,
    hidden_at: "2026-10-12T00:00:00Z",
    body: "Private fixture body",
    sign_off: "Private fixture signature",
  });
  const view = toNotebookView({ notebook, entries: [buildEntry({}), hidden] });
  assert.deepEqual(
    view.entries.map(({ id }) => id),
    [1]
  );
  assert.deepEqual(view.hiddenEntryIds, [2]);
  assert.deepEqual(view.redactions, [{ page: 1, row: 2, rowCount: 3 }]);

  const hiddenDoodle = buildEntry({
    ...hidden,
    kind: "doodle",
    body: "",
    drawing: { privateFixture: true },
    script: "arabic",
    created_at: "2026-10-13T00:00:00Z",
    sign_off: null,
  });
  assert.equal(
    JSON.stringify(view),
    JSON.stringify(
      toNotebookView({ notebook, entries: [buildEntry({}), hiddenDoodle] })
    )
  );
});

test("redactions split at page boundaries and leave rewritten and reclaimed lines open", () => {
  const hidden = buildEntry({
    id: 2,
    line_start: 5,
    line_count: 9,
    hidden_at: "2026-10-12T00:00:00Z",
  });
  const replacement = buildEntry({
    id: 3,
    page: 2,
    line_start: 2,
    line_count: 2,
  });
  const latest = buildEntry({ id: 4, page: 2, line_start: 5 });
  const view = toNotebookView({
    notebook: { ...notebook, filled_at: null, lines_used: 13 },
    entries: [hidden, replacement, latest],
  });
  assert.equal(view.linesUsed, 12);
  assert.deepEqual(view.redactions, [
    { page: 1, row: 4, rowCount: 2 },
    { page: 2, row: 0, rowCount: 1 },
    { page: 2, row: 3, rowCount: 1 },
  ]);
});

test("a confirmed hide removes the loaded note and displays the same redactions as a fresh read", () => {
  const hidden = buildEntry({
    id: 2,
    line_start: 3,
    line_count: 3,
    body: "Private fixture body",
    sign_off: "Private fixture signature",
  });
  const following = buildEntry({ id: 3, line_start: 6 });
  const loaded = toNotebookView({
    notebook,
    entries: [buildEntry({}), hidden, following],
  });
  const fresh = toNotebookView({
    notebook,
    entries: [
      buildEntry({}),
      { ...hidden, hidden_at: "2026-10-12T00:00:00Z" },
      following,
    ],
  });
  assert.deepEqual(
    hideNotebookEntry({ notebook: loaded, entryId: hidden.id }),
    fresh
  );
});
