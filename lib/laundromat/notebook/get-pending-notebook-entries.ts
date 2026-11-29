import type { NotebookEntryView } from "./to-notebook-entry-view";
import type { NotebookView } from "./to-notebook-view";

export type PendingNotebookEntry = {
  notebookNumber: number;
  entry: NotebookEntryView;
} & ({ kind: "saved" } | { kind: "remote"; observedDuringRequest: number });

export function getPendingNotebookEntries(options: {
  notebook: NotebookView;
  pending: PendingNotebookEntry[];
  completedRequest?: number;
}) {
  if (options.pending.length === 0) return options.pending;
  const loadedIds = new Set([
    ...options.notebook.entries.map((entry) => entry.id),
    ...options.notebook.hiddenEntryIds,
  ]);
  return options.pending.filter((pending) => {
    if (
      pending.notebookNumber !== options.notebook.number ||
      loadedIds.has(pending.entry.id)
    )
      return false;
    return (
      pending.kind === "saved" ||
      options.completedRequest === undefined ||
      pending.observedDuringRequest >= options.completedRequest
    );
  });
}
